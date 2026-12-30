const { spawnSync } = require('node:child_process');
const { Pool } = require('pg');
const { loadEnvConfig } = require('@next/env');

async function main() {
  const pm2 = spawnSync('pm2', ['jlist'], { encoding: 'utf8', timeout: 10000 });
  if (pm2.status !== 0) throw new Error('PM2');
  const apps = JSON.parse(pm2.stdout);
  const app = apps.find(item => item.name === 'pappare');
  const worker = apps.find(item => item.name === 'pappare-cinema-notifications');
  console.log('Повторная отправка (PM2):', worker?.pm2_env.status ?? 'процесс отсутствует');
  if (!app || app.pm2_env.status !== 'online') throw new Error('pappare');
  const settings = app.pm2_env;
  for (const name of ['TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID', 'CINEMA_DEMO', 'CINEMA_DATABASE_URL', 'DATABASE_URL']) {
    const value = settings[name] ?? settings.env?.[name];
    if (typeof value === 'string') process.env[name] = value;
    else delete process.env[name];
  }
  loadEnvConfig(settings.pm_cwd, false);
  console.log('Режим киноужинов:', process.env.CINEMA_DEMO === 'false' ? 'рабочий' : 'демо');
  console.log('Токен бота:', process.env.TELEGRAM_BOT_TOKEN ? 'есть' : 'отсутствует');
  console.log('Чат Telegram:', process.env.TELEGRAM_CHAT_ID ? 'задан' : 'не задан');

  const connectionString = process.env.CINEMA_DATABASE_URL || process.env.DATABASE_URL;
  if (!connectionString) throw new Error('database');
  const pool = new Pool({ connectionString, connectionTimeoutMillis: 8000, statement_timeout: 8000 });
  try {
    const { rows } = await pool.query(`
      SELECT o.event_id, count(*) AS paid,
        count(*) FILTER (WHERE n.delivered=1) AS sent,
        count(*) FILTER (WHERE n.delivered=0) AS queued,
        count(*) FILTER (WHERE n.id IS NULL) AS missing
      FROM cinema_orders o
      LEFT JOIN cinema_notifications n ON n.id = o.id || ':paid'
      WHERE o.status='paid'
      GROUP BY o.event_id ORDER BY o.event_id
    `);
    if (!rows.length) console.log('Оплаченных заказов пока нет.');
    for (const row of rows) {
      console.log(row.event_id, 'Оплачено:', row.paid, 'Отправлено:', row.sent,
        'В очереди:', row.queued, 'Без записи об уведомлении:', row.missing);
    }
  } finally {
    await pool.end();
  }
  try {
    const relay = await fetch('https://pappare.vercel.app/api/cinema-notifications', {
      signal: AbortSignal.timeout(8000), redirect: 'manual'
    });
    console.log('Канал через Vercel:', relay.headers.get('x-pappare-cinema-relay') === 'v1'
      ? 'готов к приёму подписанных запросов' : 'пока не опубликован (HTTP ' + relay.status + ')');
  } catch {
    console.log('Vercel недоступен с VPS.');
  }
  try {
    const response = await fetch('https://api.telegram.org/', {
      signal: AbortSignal.timeout(8000), redirect: 'manual'
    });
    console.log('Telegram доступен с VPS, HTTP', response.status);
  } catch {
    console.log('Telegram недоступен с VPS. Проверьте соединение.');
  }
}
main().catch(() => {
  console.error('Проверка прервана. Проверьте запуск pappare в PM2 и подключение к базе.');
  process.exitCode = 1;
});
