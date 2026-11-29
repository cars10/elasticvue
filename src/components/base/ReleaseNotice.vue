<template>
  <q-banner
    v-if="!store.dismissed"
    rounded
    inline-actions
    class="tool-banner tool-banner--info q-mb-lg"
    data-testid="release-notice"
  >
    <template #avatar>
      <q-icon name="campaign" color="primary" />
    </template>
    {{ t('base.release_notice.text') }}
    <template #action>
      <q-btn
        unelevated
        no-caps
        color="primary-dark"
        :label="t('base.release_notice.blog')"
        :href="BLOG_URL"
        target="_blank"
        rel="nofollow"
        data-testid="release-notice-blog"
      />
      <q-btn
        flat
        round
        dense
        icon="close"
        :title="t('base.release_notice.dismiss')"
        class="q-ml-sm"
        data-testid="release-notice-dismiss"
        @click="store.dismiss()"
      />
    </template>
  </q-banner>
</template>

<script setup lang="ts">
import { useTranslation } from '../../composables/i18n.ts'
import { useReleaseNoticeStore } from '../../store/releaseNotice.ts'

const BLOG_URL = 'https://elasticvue.com/blog/elasticvue-2-0'

const t = useTranslation()
const store = useReleaseNoticeStore()
</script>
