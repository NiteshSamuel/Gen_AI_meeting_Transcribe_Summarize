(async () => {
  try {
    await import('./src/main.ts');
  } catch (e) {
    console.error('IMPORT ERROR:', e);
    try {
      console.error('stack:', e && e.stack ? e.stack : JSON.stringify(e));
    } catch (e2) {
      console.error('failed to stringify error', e2);
    }
    process.exit(1);
  }
})();
