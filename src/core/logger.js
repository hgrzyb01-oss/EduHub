export const Logger = {
  history: [],

  info(scope, message, meta = null) {
    const entry = { level: "INFO", scope, message, meta, at: new Date().toISOString() };
    this.history.unshift(entry);
    if (this.history.length > 50) this.history.pop();
    console.info(`[EduHub:${scope}]`, message, meta || "");
  },

  warn(scope, message, meta = null) {
    const entry = { level: "WARN", scope, message, meta, at: new Date().toISOString() };
    this.history.unshift(entry);
    if (this.history.length > 50) this.history.pop();
    console.warn(`[EduHub:${scope}]`, message, meta || "");
  },

  error(scope, message, err = null) {
    const entry = {
      level: "ERROR",
      scope,
      message,
      detail: err ? String(err.message || err) : null,
      at: new Date().toISOString()
    };
    this.history.unshift(entry);
    if (this.history.length > 50) this.history.pop();
    console.error(`[EduHub:${scope}]`, message, err || "");
  }
};
