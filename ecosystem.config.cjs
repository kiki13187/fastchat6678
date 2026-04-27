module.exports = {
  apps: [
    {
      name: "fastchat-server",
      script: "npx",
      args: "tsx server.ts",
      env: {
        NODE_ENV: "development",
        PORT: 3000
      },
      watch: false, // On désactive le watch par défaut pour éviter les redémarrages intempestifs
      max_memory_restart: "1G",
      error_file: "./logs/pm2-err.log",
      out_file: "./logs/pm2-out.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss",
      merge_logs: true,
      autorestart: true
    }
  ]
};
