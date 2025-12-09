import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { ResponseCommonAction } from "@/apis/types";

/**
 * 新增401的code处理
 * @param state state of action
 * @param onSuccess success callback
 * @param onFail fail callback
 */
export const useHandleFormAction = (
  state: ResponseCommonAction,
  onSuccess: (state: ResponseCommonAction) => void,
  onFail?: (state: ResponseCommonAction) => void
) => {
  const router = useRouter();
  useEffect(() => {
    if (!state.success && state.message) {
      toast.error(state.message);
      if (state.code === 401) {
        router.replace("/login");
      }
    }
    if (state.success) {
      onSuccess(state);
    } else {
      onFail?.(state);
    }
  }, [state, onSuccess, onFail, router]);
};
