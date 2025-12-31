// src/shared/services/signalr/signalr.service.ts
import {
  HubConnection,
  HubConnectionBuilder,
  HubConnectionState,
  LogLevel,
} from '@microsoft/signalr';

type ReadyCallback = () => void;

class SignalRService {
  private connection: HubConnection | null = null;
  private connected = false;

  /* ===== READY STATE (thay BehaviorSubject) ===== */
  private ready = false;
  private readyCallbacks = new Set<ReadyCallback>();

  /* ================= INIT ================= */

  init(hubUrl: string, hubName?: string) {
    if (this.connection) return;

    this.connection = new HubConnectionBuilder()
      .withUrl(hubName ? `${hubUrl}/${hubName}` : hubUrl)
      .withAutomaticReconnect()
      .configureLogging(LogLevel.Information)
      .build();

    this.connection.onreconnected(() => {
      this.connected = true;
      this.setReady(true);
      console.log('[SignalR] Reconnected');
    });

    this.connection.onclose(() => {
      this.connected = false;
      this.setReady(false);
      console.log('[SignalR] Disconnected');
    });

    console.log('[SignalR] Init');
  }

  async start() {
    if (!this.connection) {
      throw new Error('SignalR chưa init');
    }

    if (this.connection.state === HubConnectionState.Connected) {
      return;
    }

    await this.connection.start();
    this.connected = true;
    this.setReady(true);

    console.log('[SignalR] Connected');
  }

  async stop() {
    if (!this.connection) return;

    await this.connection.stop();
    this.connection = null;
    this.connected = false;
    this.setReady(false);

    console.log('[SignalR] Stopped');
  }

  isConnected() {
    return this.connected;
  }

  /* ================= READY API ================= */

  isReady() {
    return this.ready;
  }

  waitUntilReady(): Promise<void> {
    if (this.ready) return Promise.resolve();

    return new Promise(resolve => {
      const cb = () => {
        this.offReady(cb);
        resolve();
      };
      this.onReady(cb);
    });
  }

  onReady(cb: ReadyCallback) {
    this.readyCallbacks.add(cb);
  }

  offReady(cb: ReadyCallback) {
    this.readyCallbacks.delete(cb);
  }

  private setReady(v: boolean) {
    this.ready = v;
    if (v) {
      this.readyCallbacks.forEach(cb => cb());
    }
  }

  /* ================= GROUP ================= */

  async joinGroup(groupName: string) {
    this.ensureConnected();
    await this.connection!.invoke('JoinGroup', groupName);
    console.log('[SignalR] JoinGroup:', groupName);
  }

  async leaveGroup(groupName: string) {
    this.ensureConnected();
    await this.connection!.invoke('LeaveGroup', groupName);
    console.log('[SignalR] LeaveGroup:', groupName);
  }

  /* ================= EVENTS ================= */

  on<T = any>(eventName: string, callback: (data: T) => void) {
    this.ensureConnection();
    this.connection!.on(eventName, callback);
  }

  off(eventName: string) {
    if (!this.connection) return;
    this.connection.off(eventName);
  }

  /* ================= MESSAGE PARSE (GIỮ NGUYÊN) ================= */

  handleIncoming(message: any): any[] {
    let data: any = message;

    if (typeof message === 'string') {
      try {
        data = JSON.parse(message);
      } catch {
        return [];
      }
    }

    const items: any[] =
      Array.isArray(data?.items) ? data.items :
      data?.item ? [data.item] :
      data?.Code || data?.Title ? [data] :
      [];

    return items.map(it => {
      if (typeof it?.Data === 'string') {
        try { it.Data = JSON.parse(it.Data); } catch {}
      }
      return it;
    });
  }

  /* ================= INTERNAL ================= */

  private ensureConnected() {
    if (!this.connection || !this.connected) {
      throw new Error('SignalR chưa connect');
    }
  }

  private ensureConnection() {
    if (!this.connection) {
      throw new Error('SignalR chưa init');
    }
  }
}

export const signalRService = new SignalRService();
