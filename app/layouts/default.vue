<template>
  <div class="site">
    <SiteHeader />
    <main class="site-main">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>

<style scoped>
.site { min-height: 100dvh; display: flex; flex-direction: column; }
.site-main { flex: 1; overflow-x: clip; }
</style>
