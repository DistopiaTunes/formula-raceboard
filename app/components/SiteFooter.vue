<template>
  <footer class="footer">
    <div class="checker" />
    <div class="container inner">
      <BrandMark />
      <p class="muted">Campeonato de corrida de skate elétrico · Telemetria, pistas e recordes oficiais.</p>
      <p class="copy mono">© {{ new Date().getFullYear() }} Formula Raceboard</p>
    </div>
  </footer>
</template>

<style scoped>
.footer { margin-top: 120px; background: var(--bg-2); }
.inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding-top: 40px;
  padding-bottom: 40px;
}
p { margin: 0; font-size: 0.9rem; }
.copy { font-size: 0.75rem; color: var(--dim); }
</style>
