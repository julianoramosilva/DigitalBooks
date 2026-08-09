import mysql from 'mysql2/promise';

class Database {
  static instance = null;

  static initialize(config) {
    if (!Database.instance) {
      Database.instance = mysql.createPool({
        host: config.host,
        user: config.user,
        password: config.password,
        database: config.database,
        port: config.port || 3306,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
      });
      console.log('📦 Pool de conexões do MySQL inicializado com sucesso.');
    }
    return Database.instance;
  }

  static getInstance() {
    if (!Database.instance) {
      throw new Error("Database não inicializado. Chame Database.initialize(config) primeiro.");
    }
    return Database.instance;
  }
}

export default Database;