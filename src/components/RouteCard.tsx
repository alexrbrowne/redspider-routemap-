import Link from "next/link";
import { ColourSwatch } from "./ColourSwatch";
import type { Route, TickStatus } from "@/lib/types";

export function RouteCard({
  route,
  status,
  photoUrl,
}: {
  route: Route;
  status: TickStatus | null;
  photoUrl: string | null;
}) {
  const ring =
    status === "sent" ? "ring-2 ring-green-500" : status === "attempted" ? "ring-2 ring-yellow-500" : "";
  return (
    <Link href={`/route/${route.id}`} className={`card overflow-hidden block ${ring}`}>
      <div className="aspect-square bg-edge relative">
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl} alt={`Route ${route.number}`} className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-muted text-xs">no photo</div>
        )}
        <div className="absolute top-2 left-2 bg-black/70 rounded-md px-2 py-0.5 text-lg font-bold">
          {route.number}
        </div>
      </div>
      <div className="p-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ColourSwatch colour={route.colour} hex={route.hex} />
          <span className="text-sm">{route.colour}</span>
        </div>
        {route.grade && <span className="text-xs text-muted">{route.grade}</span>}
      </div>
    </Link>
  );
}
