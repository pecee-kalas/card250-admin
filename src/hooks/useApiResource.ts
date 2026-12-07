import { useEffect, useState } from "react";
import { AdminApiError } from "../api";

export type ResourceState<T> =
  | { status: "loading" }
  | { status: "error"; message: string; statusCode?: number }
  | { status: "success"; data: T };

export function useApiResource<T>(
  load: (signal: AbortSignal) => Promise<T>,
  dependencies: readonly unknown[],
): ResourceState<T> {
  const requestKey = JSON.stringify(dependencies);
  const [snapshot, setSnapshot] = useState<{
    key: string;
    state: ResourceState<T>;
  }>(() => ({ key: requestKey, state: { status: "loading" } }));

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setSnapshot({ key: requestKey, state: { status: "success", data } });
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const statusCode =
          error instanceof AdminApiError ? error.status : undefined;
        setSnapshot({
          key: requestKey,
          state: {
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "The request could not be completed.",
            statusCode,
          },
        });
      });

    return () => controller.abort();
    // Load changes only when its explicit request key changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);

  return snapshot.key === requestKey
    ? snapshot.state
    : { status: "loading" };
}
