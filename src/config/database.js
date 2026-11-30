const postgres = require('postgres').default;

const sql = postgres(process.env.DATABASE_URL, {
    ssl: 'require'
});

module.exports = sql;