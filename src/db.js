const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database(':memory:');

// API tipo better-sqlite3 para que todo funcione igual
db.prepare = function(sql) {
  const self = this;

  return {
    run: (...params) => {
      return new Promise((resolve, reject) => {
        self.run(sql, params, function(err) {
          if (err) return reject(err);
          resolve(this);
        });
      });
    },

    get: (...params) => {
      return new Promise((resolve, reject) => {
        self.get(sql, params, function(err, row) {
          if (err) return reject(err);
          resolve(row);
        });
      });
    },

    all: (...params) => {
      return new Promise((resolve, reject) => {
        self.all(sql, params, function(err, rows) {
          if (err) return reject(err);
          resolve(rows);
        });
      });
    }
  };
};

module.exports = db;
