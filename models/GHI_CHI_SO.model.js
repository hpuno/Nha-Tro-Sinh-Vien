const db = require("../config/database");

module.exports.GHI_CHI_SO = async () => {
  let q = `
    CREATE TABLE IF NOT EXISTS GHI_CHI_SO (
      THANGNAM VARCHAR(7) NOT NULL,
      GCS_DIEN DECIMAL(10, 2) CHECK(GCS_DIEN >= 0) NOT NULL,
      GCS_NUOC DECIMAL(10, 2) CHECK(GCS_NUOC >= 0) NOT NULL,
      GCS_ANH_DIEN LONGTEXT,
      GCS_ANH_NUOC LONGTEXT,
      NV_ID INT NOT NULL,
      TP_ID INT NOT NULL,
      PRIMARY KEY (THANGNAM, TP_ID),
      CONSTRAINT NV_GCS FOREIGN KEY (NV_ID) REFERENCES NHAN_VIEN(NV_ID),
      CONSTRAINT TP_GCS FOREIGN KEY (TP_ID) REFERENCES THUE_PHONG(TP_ID)
    )`;
  try {
    await db.query(q);
    console.log("Tao bang GHI_CHI_SO thanh cong");
  } catch (error) {
    console.log("Tao bang GHI_CHI_SO that bai", error);
    throw error;
  }
};
module.exports.INSERT = async (data) => {
  data.GCS_DIEN = parseFloat(data.GCS_DIEN);
  data.GCS_NUOC = parseFloat(data.GCS_NUOC);

  let q = `
  INSERT INTO GHI_CHI_SO(
    THANGNAM,
    GCS_DIEN,
    GCS_NUOC,
    GCS_ANH_DIEN,
    GCS_ANH_NUOC,
    NV_ID,
    TP_ID)
  VALUES (?,?,?,?,?,?,?)`;

  try {
    await db.query(q, [
      data.THANGNAM,
      data.GCS_DIEN,
      data.GCS_NUOC,
      data.GCS_ANH_DIEN,
      data.GCS_ANH_NUOC,
      data.NV_ID,
      data.TP_ID,
    ]);
  } catch (error) {
    throw error;
  }
};

module.exports.UPDATE = async (data, TP_ID, THANGNAM) => {
  data.GCS_DIEN = parseFloat(data.GCS_DIEN);
  data.GCS_NUOC = parseFloat(data.GCS_NUOC);

  let q = `
  UPDATE GHI_CHI_SO
  SET
    THANGNAM = ?,
    GCS_DIEN = ?,
    GCS_NUOC = ?,
    GCS_ANH_DIEN = ?,
    GCS_ANH_NUOC = ?,
    NV_ID = ?
  WHERE TP_ID = ? AND THANGNAM = ?`;

  try {
    await db.query(q, [
      data.THANGNAM,
      data.GCS_DIEN,
      data.GCS_NUOC,
      data.GCS_ANH_DIEN,
      data.GCS_ANH_NUOC,
      data.NV_ID,
      TP_ID,
      THANGNAM,
    ]);
  } catch (error) {
    throw error;
  }
};

module.exports.SELECT = async (find, pagination, role) => {
  const params = [role];
  const conditions = ["PHONG.NT_ID IN (?)"];

  let q = `
    SELECT
      P_TEN,
      GHI_CHI_SO.TP_ID,
      NT_TEN,
      GCS_DIEN,
      GCS_NUOC,
      THANGNAM
    FROM GHI_CHI_SO
    INNER JOIN THUE_PHONG
      ON THUE_PHONG.TP_ID = GHI_CHI_SO.TP_ID
    INNER JOIN PHONG
      ON PHONG.P_ID = THUE_PHONG.P_ID
    INNER JOIN NHA_TRO
      ON NHA_TRO.NT_ID = PHONG.NT_ID`;

  if (find.search) {
    conditions.push("PHONG.P_TEN LIKE ?");
    params.push(`%${find.search}%`);
  }

  if (find.status) {
    conditions.push("GHI_CHI_SO.THANGNAM = ?");
    params.push(find.status);
  }

  q += "\nWHERE " + conditions.join(" AND ");
  q += `
    ORDER BY STR_TO_DATE(CONCAT('01/', THANGNAM), '%d/%m/%Y') DESC
    LIMIT ?
    OFFSET ?
  `;
  params.push(pagination.limit, pagination.offset);

  try {
    const [data] = await db.query(q, params);
    return data;
  } catch (error) {
    throw error;
  }
};

module.exports.COUNT = async (find, role) => {
  const params = [role];
  const conditions = ["PHONG.NT_ID IN (?)"];

  let q = `
    SELECT COUNT(*)
    FROM GHI_CHI_SO
    INNER JOIN THUE_PHONG
      ON THUE_PHONG.TP_ID = GHI_CHI_SO.TP_ID
    INNER JOIN PHONG
      ON PHONG.P_ID = THUE_PHONG.P_ID
    INNER JOIN NHA_TRO
      ON NHA_TRO.NT_ID = PHONG.NT_ID`;

  if (find.search) {
    conditions.push("PHONG.P_TEN LIKE ?");
    params.push(`%${find.search}%`);
  }

  if (find.status) {
    conditions.push("GHI_CHI_SO.THANGNAM = ?");
    params.push(find.status);
  }

  q += "\nWHERE " + conditions.join(" AND ");

  try {
    const [data] = await db.query(q, params);
    return data;
  } catch (error) {
    throw error;
  }
};

module.exports.SELECT_DETAIL = async (TP_ID, THANGNAM) => {
  let q = `
  SELECT GHI_CHI_SO.*, NV_TEN, NT_TEN, P_TEN
  FROM GHI_CHI_SO
  INNER JOIN NHAN_VIEN
    ON GHI_CHI_SO.NV_ID = NHAN_VIEN.NV_ID
  INNER JOIN THUE_PHONG
    ON GHI_CHI_SO.TP_ID = THUE_PHONG.TP_ID
  INNER JOIN PHONG
    ON THUE_PHONG.P_ID = PHONG.P_ID
  INNER JOIN NHA_TRO
    ON PHONG.NT_ID = NHA_TRO.NT_ID
  WHERE GHI_CHI_SO.THANGNAM = ? AND GHI_CHI_SO.TP_ID = ?`;
  try {
    const [data] = await db.query(q, [THANGNAM, TP_ID]);
    return data;
  } catch (error) {
    throw error;
  }
};

module.exports.findById = async (TP_ID, THANGNAM) => {
  let q = `
  SELECT * FROM GHI_CHI_SO
  WHERE TP_ID = ? AND THANGNAM = ?`;
  try {
    const [data] = await db.query(q, [TP_ID, THANGNAM]);
    return data;
  } catch (error) {
    throw error;
  }
};

module.exports.DELETE = async (TP_ID, THANGNAM) => {
  let q = `
  DELETE FROM GHI_CHI_SO
  WHERE TP_ID = ? AND THANGNAM = ?`;

  try {
    await db.query(q, [TP_ID, THANGNAM]);
  } catch (error) {
    throw error;
  }
};

module.exports.Bill = async (TP_ID, THANGNAM) => {
  let q = `
  SELECT GCS_DIEN, GCS_NUOC FROM GHI_CHI_SO
  WHERE TP_ID = ? AND THANGNAM = ?`;

  try {
    const [data] = await db.query(q, [TP_ID, THANGNAM]);
    return data;
  } catch (error) {
    throw error;
  }
};
