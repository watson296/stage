// 호스트 접속. 호스트가 단일 원본이므로 받은 내용은 그대로 따르고,
// 운영자일 때만 내 작업을 올립니다(SPEC 9).

import { signal } from "@preact/signals";
import {
  migrate,
  type CueKind,
  type Device,

  type NoticeKind,
  type Role,
} from "@stage-planner/shared";
import { store, docVersion, toast } from "../state/appState";
import { setAppRole } from "../state/roles";
import { joinProblem, STALE_LINK } from "../state/joinState";

export type ConnState = "offline" | "connecting" | "online";

export const connState = signal<ConnState>("offline");
export const connMessage = signal("");
export const myRole = signal<Role | null>(null);
export const myDeviceId = signal<string | null>(null);
export const devices = signal<Device[]>([]);
/** 서버 시각 − 내 시각(ms). 남은 시간을 모두 같은 숫자로 보게 맞춥니다(SPEC 9.6). */
export const serverSkewMs = signal(0);
export const hostUrl = signal("");

let ws: WebSocket | null = null;
let wanted: { url: string; code: string; role: Role; name: string } | null = null;
let retry = 0;
let retryTimer = 0;
/** 호스트에서 받은 내용을 반영하는 중. 그동안 올리기를 멈춥니다. */
let applyingRemote = false;
let publishTimer = 0;

const PUBLISH_DEBOUNCE_MS = 400;
const MAX_RETRY_MS = 10_000;

/** http(s) 주소를 ws(s) 주소로 바꿉니다. 사용자가 둘 중 뭘 넣어도 되게 합니다. */
export function toWsUrl(raw: string): string {
  const t = raw.trim() || location.origin;
  const withScheme = /^[a-z]+:\/\//i.test(t) ? t : `http://${t}`;
  const u = new URL(withScheme);
  u.protocol = u.protocol === "https:" || u.protocol === "wss:" ? "wss:" : "ws:";
  u.pathname = "/";
  return u.toString();
}

export function httpBase(): string {
  if (!hostUrl.value) return "";
  const u = new URL(hostUrl.value);
  u.protocol = u.protocol === "wss:" ? "https:" : "http:";
  return u.origin;
}

/** 링크로 들어온 접속인지. 코드가 거부되면 자리 고르기로 되돌립니다. */
let linkJoin = false;

export function connectFromLink(
  url: string, code: string, role: Role, name: string,
): void {
  connect(url, code, role, name);
  linkJoin = true;
}

export function connect(url: string, code: string, role: Role, name: string): void {
  disconnect(false);
  linkJoin = false;
  wanted = { url: toWsUrl(url), code, role, name };
  hostUrl.value = wanted.url;
  open();
}

function open(): void {
  if (!wanted) return;
  connState.value = "connecting";
  connMessage.value = "호스트를 찾는 중입니다.";
  let socket: WebSocket;
  try {
    socket = new WebSocket(wanted.url);
  } catch {
    connMessage.value = "주소를 읽을 수 없습니다. 호스트 화면의 주소를 확인해 주세요.";
    connState.value = "offline";
    return;
  }
  ws = socket;

  socket.onopen = () => {
    if (!wanted) return;
    retry = 0;
    send({
      t: "hello",
      payload: { code: wanted.code, role: wanted.role, deviceName: wanted.name },
    });
  };

  socket.onmessage = (ev) => {
    let msg: { t: string; payload: Record<string, unknown> };
    try {
      msg = JSON.parse(String(ev.data));
    } catch {
      return;
    }
    handle(msg);
  };

  socket.onclose = () => {
    if (ws === socket) ws = null;
    myRole.value = null;
    myDeviceId.value = null;
    if (!wanted) {
      connState.value = "offline";
      return;
    }
    connState.value = "connecting";
    // 끊기면 마지막 내용을 그대로 두고 다시 붙습니다(SPEC 9.5).
    connMessage.value = "연결이 끊겼습니다. 다시 붙는 중입니다.";
    retry = Math.min(MAX_RETRY_MS, retry ? retry * 2 : 500);
    retryTimer = window.setTimeout(open, retry);
  };

  socket.onerror = () => {
    connMessage.value = "호스트에 닿지 못했습니다. 같은 와이파이인지 확인해 주세요.";
  };
}

export function disconnect(byUser = true): void {
  if (retryTimer) {
    clearTimeout(retryTimer);
    retryTimer = 0;
  }
  if (byUser) wanted = null;
  const socket = ws;
  ws = null;
  if (socket) {
    socket.onclose = null;
    socket.close();
  }
  if (byUser) {
    connState.value = "offline";
    connMessage.value = "";
    myRole.value = null;
    myDeviceId.value = null;
    devices.value = [];
  }
}

function send(msg: unknown): void {
  if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg));
}

function applySnapshot(raw: unknown, serverTime: string): void {
  const { event } = migrate(raw);
  applyingRemote = true;
  store.replace(event);
  applyingRemote = false;
  const t = Date.parse(serverTime);
  if (!Number.isNaN(t)) serverSkewMs.value = t - Date.now();
}

function handle(msg: { t: string; payload: Record<string, unknown> }): void {
  switch (msg.t) {
    case "welcome": {
      const p = msg.payload as {
        deviceId: string; role: Role; serverTime: string; snapshot: unknown;
      };
      myDeviceId.value = p.deviceId;
      myRole.value = p.role;
      connState.value = "online";
      connMessage.value = "";
      applySnapshot(p.snapshot, p.serverTime);
      toast("호스트에 접속했습니다.");
      break;
    }
    case "snapshot": {
      const p = msg.payload as { serverTime: string; snapshot: unknown };
      applySnapshot(p.snapshot, p.serverTime);
      break;
    }
    case "patched": {
      const p = msg.payload as {
        entity: string; id: string; rev: number; changes: Record<string, unknown>;
      };
      applyPatched(p.entity, p.id, p.rev, p.changes);
      break;
    }
    case "conflict": {
      toast("다른 사람이 먼저 고쳤습니다. 호스트의 내용으로 맞췄습니다.", true);
      break;
    }
    case "notice": {
      // 내용은 바로 뒤에 오는 snapshot에 함께 들어옵니다. 여기서는 소리 없이
      // 지나가고, 화면은 문서의 공지 목록을 읽습니다.
      break;
    }
    case "devices":
      devices.value = (msg.payload as { devices: Device[] }).devices;
      break;
    case "kicked":
      toast(String(msg.payload.reason ?? "연결이 끊겼습니다."), true);
      disconnect(true);
      break;
    case "error": {
      const code = String(msg.payload.code ?? "");
      connMessage.value = String(msg.payload.message ?? "");
      // 코드가 틀렸거나 막힌 경우에는 다시 붙어도 소용이 없습니다.
      if (code === "bad_code" || code === "locked") {
        wanted = null;
        connState.value = "offline";
        // 링크로 들어온 경우라면 자리 고르기로 돌려보내고 이유를 적습니다.
        if (linkJoin) {
          linkJoin = false;
          setAppRole(null);
          joinProblem.value = STALE_LINK;
        }
      }
      toast(connMessage.value, true);
      break;
    }
    default:
      break;
  }
}

function applyPatched(
  entity: string,
  id: string,
  rev: number,
  changes: Record<string, unknown>,
): void {
  applyingRemote = true;
  store.mutate((doc) => {
    const target =
      entity === "stagePlan"
        ? doc.stagePlans.find((p) => p.id === id)
        : entity === "timetableItem"
          ? doc.timetable.items.find((i) => i.id === id)
          : doc.notices.find((n) => n.id === id);
    if (!target) return;
    Object.assign(target as unknown as Record<string, unknown>, changes);
    (target as { rev: number }).rev = rev;
  });
  applyingRemote = false;
}

// ── 내보내기 ─────────────────────────────────────────────────────────────────
export function publishNow(): void {
  if (myRole.value !== "operator" && myRole.value !== "staff") return;
  send({ t: "publish", payload: { snapshot: store.get() } });
}

export function sendItemStart(itemId: string): void {
  send({ t: "itemStart", payload: { itemId } });
}
export function sendItemEnd(itemId: string): void {
  send({ t: "itemEnd", payload: { itemId } });
}
export interface NoticeInput {
  kind: NoticeKind;
  text: string;
  level?: "normal" | "urgent";
  targets: Role[];
  cueKind?: CueKind;
  itemId?: string | null;
}

export function sendNotice(input: NoticeInput): void {
  send({
    t: "notice",
    payload: {
      kind: input.kind,
      text: input.text,
      level: input.level ?? "normal",
      targets: input.targets,
      cueKind: input.cueKind,
      itemId: input.itemId ?? null,
    },
  });
}

/** 띄워 둔 공지를 내립니다. FOH만 할 수 있고 서버가 다시 확인합니다. */
export function closeNotice(noticeId: string): void {
  send({ t: "noticeClose", payload: { noticeId } });
}
export function ackNotice(noticeId: string): void {
  send({ t: "ack", payload: { noticeId } });
  // 서버 답을 기다리지 않고 이 화면에서는 바로 닫습니다. 공연 중에 멈칫하면
  // 안 되고, 서버가 거절해도 다시 뜨게 됩니다.
  ackedHere.value = [...ackedHere.value, noticeId];
}

/** 이 기기에서 이미 확인을 누른 공지. 서버 기록이 오기 전까지 씁니다. */
export const ackedHere = signal<string[]>([]);
export function kickDevice(deviceId: string): void {
  send({ t: "kick", payload: { deviceId } });
}

/**
 * 지금 이 기기가 고칠 수 있는지. 호스트에 붙어 있으면 운영자만 고칩니다.
 * 서버도 같은 검사를 하지만, 화면에서도 막아야 고친 것이 조용히 사라지지
 * 않습니다. 혼자 쓸 때는 늘 고칠 수 있습니다.
 */
export function canEdit(): boolean {
  return connState.value === "offline" || myRole.value === "operator";
}

export function readOnly(): boolean {
  return !canEdit();
}

/** 타임테이블은 FOH와 운영팀 모두 고칠 수 있습니다. */
export function timetableReadOnly(): boolean {
  return !(connState.value === "offline" || myRole.value === "operator" || myRole.value === "staff");
}

/**
 * 운영자가 고친 것을 호스트에 올립니다. 항목 단위 patch 대신 통째로 올리는
 * 이유는, 도면 편집이 한 번에 여러 항목을 건드리고 운영자가 보통 한 명이기
 * 때문입니다. 여럿이 같은 항목을 고치는 경우는 patch와 rev로 거릅니다.
 */
store.subscribe(() => {
  if (applyingRemote || connState.value !== "online" || (myRole.value !== "operator" && myRole.value !== "staff")) return;
  if (publishTimer) clearTimeout(publishTimer);
  publishTimer = window.setTimeout(() => {
    publishTimer = 0;
    publishNow();
  }, PUBLISH_DEBOUNCE_MS);
});

/** 화면이 다시 그려지도록 문서 번호를 읽습니다. */
export function liveVersion(): number {
  return docVersion.value;
}
