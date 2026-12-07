import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { adminApi } from "../api";
import ResourceState from "../components/ResourceState";
import { useApiResource } from "../hooks/useApiResource";

export default function LiveOperations() {
  const [refreshKey, setRefreshKey] = useState(0);
  const state = useApiResource((signal) => adminApi.onlineRooms({ signal }), [refreshKey]);
  return <><header className="page-header"><div><p className="eyebrow">MULTIPLAYER</p><h1>Live operations</h1><p>Room and revision metadata only. No private hands or hidden assignments.</p></div><button className="button" onClick={() => setRefreshKey((value) => value + 1)}><RefreshCw size={15} /> Refresh</button></header>
    <section className="panel"><ResourceState state={state}>{(data) => <><p>Redis: {data.redisHealthy === null ? "not configured" : data.redisHealthy ? "healthy" : "unavailable"} · Presence source: {data.presenceSource}</p><div className="config-history">{data.items.map((room) => <article key={room.roomId}><strong>{room.code} · {room.status} · {room.playerCount} seats</strong><span>{room.humanCount} humans · {room.botCount} bots · {room.readyCount} ready · {room.connectedPlayers === null ? "presence unavailable" : `${room.connectedPlayers} connected`}</span><small>Room revision {room.roomRevision} · Game revision {room.gameRevision ?? "not started"} · {room.gamePhase ?? "lobby"}</small></article>)}</div>{!data.items.length && <p>No online rooms are recorded.</p>}</>}</ResourceState></section></>;
}
