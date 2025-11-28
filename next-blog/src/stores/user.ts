"use client"

import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import { type UserInfoResponseData} from '@/lib/api/apis'

const defaultUser: UserInfoResponseData = {
  id: 0,
  username: '',
  nickname: null,
  createdAt: '',
}

interface UserStore {
  userInfo: UserInfoResponseData
  setUserInfo: (userInfo: UserInfoResponseData) => void
  clearUserInfo: () => void
}

export const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      userInfo: defaultUser,
      setUserInfo: (userInfo) => set({ userInfo }),
      clearUserInfo: () => set({ userInfo: defaultUser }),
    }),
    {
      name: 'user-info',
      storage: createJSONStorage(() => localStorage),
    }
  )
)