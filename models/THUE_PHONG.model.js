const db = require("../config/database");

module.exports.THUE_PHONG = async () => {
  let q = `
  CREATE TABLE IF NOT EXISTS THUE_PHONG (
  TP_ID INT AUTO_INCREMENT PRIMARY KEY,
  TP_DATCOC INT CHECK(TP_DATCOC > 0), 
  TP_GIA INT NOT NULL CHECK(TP_GIA > 0),
  TP_GIADIEN INT NOT NULL CHECK(TP_GIADIEN > 0),
  TP_GIANUOC INT NOT NULL CHECK(TP_GIANUOC > 0),
  TP_GIARAC INT NOT NULL CHECK(TP_GIARAC > 0),

  TP_NGAYTHUE DATE,
  TP_NGAY_KETTHUC DATE,
  TP_TRANGTHAI VARCHAR(255) DEFAULT "confirm",

  NV_ID INT,
  KT_ID INT NOT NULL,
  P_ID INT NOT NULL,

  CONSTRAINT TP_TP FOREIGN KEY (KT_ID) REFERENCES KHACH_THUE(KT_ID),
  CONSTRAINT TP_NV FOREIGN KEY (NV_ID) REFERENCES NHAN_VIEN(NV_ID),
  CONSTRAINT TP_PHONG FOREIGN KEY (P_ID) REFERENCES PHONG(P_ID))`;
  try {
    await db.query(q);
    console.log("Tao bang THUE_PHONG thanh cong");
  } catch (error) {
    console.log(error);
    console.log("Tao bang THUE_PHONG that bai");
  }
};

module.exports.INSERT = async (data, KT_ID, P_ID) => {
  let q = `
  INSERT INTO 
  THUE_PHONG (TP_NGAYTHUE, TP_NGAY_KETTHUC, KT_ID, P_ID, TP_GIADIEN, TP_GIANUOC, TP_GIARAC, TP_GIA)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

  try {
    await db.query(q, [
      data.TP_NGAYTHUE,
      data.TP_NGAY_KETTHUC,
      KT_ID,
      P_ID,
      data.TP_GIADIEN,
      data.TP_GIANUOC,
      data.TP_GIARAC,
      data.TP_GIA,
    ]);
  } catch (error) {
    throw error;
  }
};

module.exports.findByID = async (key, value) => {
  let q = `
  SELECT * FROM THUE_PHONG
  WHERE ${key} = ?`;
  try {
    const [data] = await db.query(q, [value]);
    return data;
  } catch (error) {
    throw error;
  }
};

module.exports.SELECT_ID_RENTAL = async (key) => {
  let q = `SELECT ${key} FROM THUE_PHONG`;
  try {
    const [data] = await db.query(q);
    return data;
  } catch (error) {
    throw error;
  }
};

module.exports.SELECT_RENTAL = async (key, id) => {
  let q = `
  SELECT * FROM THUE_PHONG
  INNER JOIN PHONG ON THUE_PHONG.P_ID = PHONG.P_ID
  INNER JOIN NHA_TRO ON PHONG.NT_ID = NHA_TRO.NT_ID
  WHERE ${key} = ? `;

  try {
    const [data] = await db.query(q, [id]);
    return data;
  } catch (error) {
    throw error;
  }
};

module.exports.SELECT_ACTIVE = async (role) => {
  let q = `
  SELECT PHONG.*, TP_ID, NT_TEN FROM THUE_PHONG
  INNER JOIN PHONG ON THUE_PHONG.P_ID = PHONG.P_ID
  INNER JOIN NHA_TRO ON PHONG.NT_ID = NHA_TRO.NT_ID
  WHERE TP_TRANGTHAI = 'active' AND PHONG.NT_ID IN (?)`;
  try {
    const [data] = await db.query(q, [role]);
    return data;
  } catch (error) {
    throw error;
  }
};

module.exports.SELECT = async (find, pagination, role) => {
  const params = [role];
  const conditions = ["PHONG.NT_ID IN (?)"];

  let q = `
  SELECT * FROM THUE_PHONG
  INNER JOIN PHONG ON THUE_PHONG.P_ID = PHONG.P_ID
  INNER JOIN NHA_TRO ON PHONG.NT_ID = NHA_TRO.NT_ID
  INNER JOIN KHACH_THUE ON KHACH_THUE.KT_ID = THUE_PHONG.KT_ID`;

  if (find.search) {
    conditions.push("P_TEN LIKE ?");
    const search = `%${find.search}%`;
    params.push(search);
  }

  if (find.status) {
    conditions.push("TP_TRANGTHAI = ?");
    params.push(find.status);
  }
  if (conditions.length > 0) q += "\nWHERE " + conditions.join(" AND ");

  q += `
    ORDER BY TP_ID DESC
    LIMIT ?
    OFFSET ?`;

  params.push(pagination.limit, pagination.offset);

  try {
    const data = await db.query(q, params);
    return data[0];
  } catch (error) {
    throw error;
  }
};

module.exports.COUNT = async (find, role) => {
  const params = [role];
  const conditions = ["PHONG.NT_ID IN (?)"];

  let q = `
  SELECT COUNT(*) FROM THUE_PHONG
  INNER JOIN PHONG ON THUE_PHONG.P_ID = PHONG.P_ID
  INNER JOIN NHA_TRO ON PHONG.NT_ID = NHA_TRO.NT_ID
  INNER JOIN KHACH_THUE ON KHACH_THUE.KT_ID = THUE_PHONG.KT_ID`;

  if (find.search) {
    conditions.push("P_TEN LIKE ?");
    const search = `%${find.search}%`;
    params.push(search);
  }

  if (find.status) {
    conditions.push("TP_TRANGTHAI = ?");
    params.push(find.status);
  }
  if (conditions.length > 0) q += "\nWHERE " + conditions.join(" AND ");

  try {
    const [result] = await db.query(q, params);
    return result;
  } catch (error) {
    throw error;
  }
};

module.exports.CHANGE_STATUS = async (id, status) => {
  let q = `
  UPDATE THUE_PHONG
  SET TP_TRANGTHAI = ?
  WHERE TP_ID = ?`;

  try {
    await db.query(q, [status, id]);
  } catch (error) {
    throw error;
  }
};

module.exports.CHANGE_STATUS_NV = async (id, status, NV_ID) => {
  let q = `
  UPDATE THUE_PHONG
  SET TP_TRANGTHAI = ?, NV_ID = ?
  WHERE TP_ID = ?`;

  try {
    await db.query(q, [status, NV_ID, id]);
  } catch (error) {
    throw error;
  }
};

module.exports.DELETE = async (id) => {
  let q = `
  DELETE FROM THUE_PHONG
  WHERE TP_ID = ?`;

  try {
    await db.query(q, [id]);
  } catch (error) {
    throw error;
  }
};

module.exports.SELECT_DETAIL = async (id) => {
  let q = `
  SELECT 
    THUE_PHONG.*, 
    P_TEN,
    P_ANH,
    NT_TEN,
    KT_TEN,
    KT_SDT,
    KT_CCCD,
    KT_EMAIL,
    P_SL,
    P_DIENTICH,
    NV_TEN,
    NV_EMAIL
  FROM THUE_PHONG
  INNER JOIN NHAN_VIEN
    ON THUE_PHONG.NV_ID = NHAN_VIEN.NV_ID
  INNER JOIN PHONG
    ON THUE_PHONG.P_ID = PHONG.P_ID
  INNER JOIN NHA_TRO
    ON PHONG.NT_ID = NHA_TRO.NT_ID
  INNER JOIN KHACH_THUE
    ON KHACH_THUE.KT_ID = THUE_PHONG.KT_ID
  WHERE TP_ID = ?`;

  try {
    const [data] = await db.query(q, [id]);
    return data;
  } catch (error) {
    throw error;
  }
};

module.exports.UPDATE = async (id, data) => {
  let q = `
  UPDATE THUE_PHONG
  SET 
    P_ID = ?,
    TP_NGAYTHUE = ?,
    TP_NGAY_KETTHUC = ?
  WHERE TP_ID = ?`;

  try {
    await db.query(q, [data.P_ID, data.TP_NGAYTHUE, data.TP_NGAY_KETTHUC, id]);
  } catch (error) {
    throw error;
  }
};

module.exports.DB_CONFRIM_RENTAL = async (role) => {
  let q = `
  SELECT COUNT(*) AS YEU_CAU_THUE
  FROM THUE_PHONG TP
  INNER JOIN PHONG P ON TP.P_ID = P.P_ID
  WHERE P.NT_ID IN (?)
  AND TP.TP_TRANGTHAI = 'confirm'`;

  try {
    const [data] = await db.query(q, [role]);
    return data;
  } catch (error) {
    throw error;
  }
};
