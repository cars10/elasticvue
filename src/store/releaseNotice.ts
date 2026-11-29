import { defineStore } from 'pinia'

type ReleaseNoticeState = {
  dismissed: boolean
}

export const useReleaseNoticeStore = defineStore('releaseNotice', {
  state: (): ReleaseNoticeState => ({
    dismissed: false
  }),
  actions: {
    dismiss() {
      this.dismissed = true
    }
  },
  persist: true
})
