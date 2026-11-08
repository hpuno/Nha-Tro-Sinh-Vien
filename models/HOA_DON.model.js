const db = require("../config/database");

module.exports.HOA_DON = async () => {
  let q = `
    CREATE TABLE IF NOT EXISTS HOA_DON (
    HD_ID INT AUTO_INCREMENT PRIMARY KEY,
    HD_TONGTIEN INT CHECK(HD_TONGTIEN > 0) NOT NULL,
    HD_KHAUTRU INT CHECK(HD_KHAUTRU >= 0) NOT NULL,
    HD_NGAYLAP DATE,
    THANGNAM VARCHAR(7) NOT NULL,
    HD_TRANGTHAI VARCHAR(50) DEFAULT "Unpaid",
    NV_ID INT NOT NULL,
    TP_ID INT NOT NULL,
    CONSTRAINT HD_NV FOREIGN KEY (NV_ID) REFERENCES NHAN_VIEN(NV_ID),
    CONSTRAINT TP_HD FOREIGN KEY (TP_ID) REFERENCES THUE_PHONG(TP_ID))`;
  try {
    await db.query(q);
    const [columns] = await db.query("SHOW COLUMNS FROM HOA_DON");
    const oldColumn = columns.some((item) => item.Field === "HD_KY_HOADON");
    const newColumn = columns.some((item) => item.Field === "THANGNAM");

    if (oldColumn && !newColumn) {
      await db.query("ALTER TABLE HOA_DON ADD COLUMN THANGNAM VARCHAR(7) NULL");
    }

    if (oldColumn) {
      await db.query(
        "UPDATE HOA_DON SET THANGNAM = COALESCE(HD_KY_HOADON, DATE_FORMAT(HD_NGAYLAP, '%m/%Y')) WHERE THANGNAM IS NULL",
      );
      await db.query("ALTER TABLE HOA_DON MODIFY THANGNAM VARCHAR(7) NOT NULL");
      await db.query("ALTER TABLE HOA_DON DROP COLUMN HD_KY_HOADON");
    }
    console.log("Tao bang HOA_DON thanh cong");
  } catch (error) {
    console.log("Tao bang HOA_DON that bai", error);
    throw error;
  }
};

module.exports.SELECT = async (find, pagination, role) => {
  const params = [role];
  const conditions = ["PHONG.NT_ID IN (?)"];

  let q = `
  SELECT
    HOA_DON.*,
    P_TEN,
    PHONG.P_ID,
    NT_TEN,
    NHA_TRO.NT_ID,
    KT_TEN
  FROM HOA_DON
  INNER JOIN THUE_PHONG
    ON THUE_PHONG.TP_ID = HOA_DON.TP_ID
  INNER JOIN PHONG
    ON PHONG.P_ID = THUE_PHONG.P_ID
  INNER JOIN NHA_TRO
    ON NHA_TRO.NT_ID = PHONG.NT_ID
  INNER JOIN KHACH_THUE
    ON KHACH_THUE.KT_ID = THUE_PHONG.KT_ID`;

  if (find.search) {
    conditions.push("PHONG.P_TEN LIKE ?");
    params.push(`%${find.search}%`);
  }

  if (find.status) {
    conditions.push("HOA_DON.THANGNAM = ?");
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
  FROM HOA_DON
  INNER JOIN THUE_PHONG
    ON THUE_PHONG.TP_ID = HOA_DON.TP_ID
  INNER JOIN PHONG
    ON PHONG.P_ID = THUE_PHONG.P_ID
  INNER JOIN NHA_TRO
    ON NHA_TRO.NT_ID = PHONG.NT_ID`;

  if (find.search) {
    conditions.push("PHONG.P_TEN LIKE ?");
    params.push(`%${find.search}%`);
  }

  if (find.status) {
    conditions.push("HOA_DON.THANGNAM = ?");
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

module.exports.INSERT = async (data) => {
  data.HD_KHAUTRU = parseInt(data.HD_KHAUTRU.replaceAll(",", ""));
  data.HD_TONGTIEN = parseInt(data.HD_TONGTIEN);
  data.HD_TONGTIEN -= data.HD_KHAUTRU;
  let q = `
  INSERT INTO HOA_DON (
    HD_TONGTIEN,
    HD_KHAUTRU,
    HD_NGAYLAP,
    THANGNAM,
    NV_ID,
    TP_ID)
  VALUES (?,?,?,?,?,?);
  `;
  try {
    const [id] = await db.query(q, [
      data.HD_TONGTIEN,
      data.HD_KHAUTRU,
      data.HD_NGAYLAP,
      data.THANGNAM,
      data.NV_ID,
      data.TP_ID,
    ]);
    return id.insertId;
  } catch (error) {
    throw error;
  }
};

module.exports.DELETE = async (key, id) => {
  let q = `
  DELETE FROM HOA_DON
  WHERE ${key} = ?`;

  try {
    await db.query(q, [id]);
  } catch (error) {
    throw error;
  }
};

module.exports.finById = async (key, id) => {
  let q = `
  SELECT
    HOA_DON.*,
    NV_TEN,
    P_TEN,
    NT_TEN
  FROM HOA_DON
  INNER JOIN NHAN_VIEN
    ON NHAN_VIEN.NV_ID = HOA_DON.NV_ID
  INNER JOIN THUE_PHONG
    ON THUE_PHONG.TP_ID = HOA_DON.TP_ID
  INNER JOIN PHONG
    ON PHONG.P_ID = THUE_PHONG.P_ID
  INNER JOIN NHA_TRO
    ON NHA_TRO.NT_ID = PHONG.NT_ID
  WHERE ${key} = ?`;

  try {
    const [data] = await db.query(q, [id]);
    return data;
  } catch (error) {
    throw error;
  }
};

module.exports.SELECT_TENANT = async (id, find, pagination) => {
  const params = [id];
  const conditions = ["KHACH_THUE.KT_ID = ?"];

  let q = `
  SELECT HOA_DON.*, P_TEN, NT_TEN, P_ANH
  FROM HOA_DON
  INNER JOIN THUE_PHONG
    ON THUE_PHONG.TP_ID = HOA_DON.TP_ID
  INNER JOIN PHONG
    ON PHONG.P_ID = THUE_PHONG.P_ID
  INNER JOIN NHA_TRO
    ON NHA_TRO.NT_ID = PHONG.NT_ID
  INNER JOIN KHACH_THUE
    ON KHACH_THUE.KT_ID = THUE_PHONG.KT_ID
    `;

  if (find.status) {
    conditions.push("THANGNAM = ?");
    params.push(find.status);
  }

  q += `
  WHERE ${conditions.join(" AND ")}
  ORDER BY HOA_DON.THANGNAM DESC
  LIMIT ?
  OFFSET ?`;

  params.push(pagination.limit, pagination.offset);

  try {
    const [data] = await db.query(q, params);
    return data;
  } catch (error) {
    throw error;
  }
};

module.exports.COUNT_RENTAL = async (id, find) => {
  const params = [id];
  const conditions = ["KHACH_THUE.KT_ID = ?"];

  let q = `
  SELECT COUNT(*)
  FROM HOA_DON
  INNER JOIN THUE_PHONG
    ON THUE_PHONG.TP_ID = HOA_DON.TP_ID
  INNER JOIN PHONG
    ON PHONG.P_ID = THUE_PHONG.P_ID
  INNER JOIN NHA_TRO
    ON NHA_TRO.NT_ID = PHONG.NT_ID
  INNER JOIN KHACH_THUE
    ON KHACH_THUE.KT_ID = THUE_PHONG.KT_ID
    `;

  if (find.status) {
    conditions.push("THANGNAM = ?");
    params.push(find.status);
  }

  q += `WHERE ${conditions.join(" AND ")}`;

  try {
    const [data] = await db.query(q, params);
    return data;
  } catch (error) {
    throw error;
  }
};

module.exports.SELECT_PAYMENT = async (id) => {
  let q = `
  SELECT HOA_DON.*, P_TEN, NT_TEN, P_ANH
  FROM HOA_DON
  INNER JOIN THUE_PHONG
    ON THUE_PHONG.TP_ID = HOA_DON.TP_ID
  INNER JOIN PHONG
    ON PHONG.P_ID = THUE_PHONG.P_ID
  INNER JOIN NHA_TRO
    ON NHA_TRO.NT_ID = PHONG.NT_ID
  INNER JOIN KHACH_THUE
    ON KHACH_THUE.KT_ID = THUE_PHONG.KT_ID
  WHERE HD_ID = ?`;

  try {
    const [data] = await db.query(q, [id]);
    return data;
  } catch (error) {
    throw error;
  }
};

module.exports.UPDATE_STATUS = async (id) => {
  let q = `
  UPDATE HOA_DON
  SET HD_TRANGTHAI = "paid"
  WHERE HD_ID = ?`;

  try {
    await db.query(q, [id]);
  } catch (error) {
    throw error;
  }
};

module.exports.CHANGE_PAID = async (id) => {
  let q = `
  UPDATE HOA_DON
  SET HD_TRANGTHAI = "Paid"
  WHERE HD_ID = ?`;

  try {
    await db.query(q, [id]);
  } catch (error) {
    throw error;
  }
};

module.exports.DB_COUNT_Bill = async (role) => {
  let q = `
  SELECT COALESCE(SUM(HD.HD_TONGTIEN), 0) AS DOANH_THU
  FROM HOA_DON HD
  INNER JOIN THUE_PHONG TP ON HD.TP_ID = TP.TP_ID
  INNER JOIN PHONG P ON TP.P_ID = P.P_ID
  WHERE P.NT_ID IN (?)
  AND HD.HD_TRANGTHAI = 'Paid'`;

  try {
    const [data] = await db.query(q, [role]);
    return data;
  } catch (error) {
    throw error;
  }
};

module.exports.DB_AGV_Bill = async (role) => {
  let q = `
  SELECT
    COALESCE(SUM(HD.HD_TONGTIEN), 0) AS TONG_DOANH_THU,
    COALESCE(SUM(HD.HD_TONGTIEN) / 6, 0) AS TRUNG_BINH_THANG
  FROM HOA_DON HD
  INNER JOIN THUE_PHONG TP ON HD.TP_ID = TP.TP_ID
  INNER JOIN PHONG P ON TP.P_ID = P.P_ID
  WHERE P.NT_ID IN (?)
  AND HD.HD_TRANGTHAI = 'Paid'
  AND STR_TO_DATE(CONCAT('01/', HD.THANGNAM), '%d/%m/%Y')
      >= DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 5 MONTH), '%Y-%m-01')
  AND STR_TO_DATE(CONCAT('01/', HD.THANGNAM), '%d/%m/%Y')
      < DATE_FORMAT(DATE_ADD(CURDATE(), INTERVAL 1 MONTH), '%Y-%m-01')`;

  try {
    const [data] = await db.query(q, [role]);
    return data;
  } catch (error) {
    throw error;
  }
};

module.exports.DB_UNPAID_Bill = async (role) => {
  let q = `
  SELECT COUNT(*) AS HOA_DON_CHUA_THANH_TOAN
  FROM HOA_DON HD
  INNER JOIN THUE_PHONG TP ON HD.TP_ID = TP.TP_ID
  INNER JOIN PHONG P ON TP.P_ID = P.P_ID
  WHERE P.NT_ID IN (?)
  AND HD.HD_TRANGTHAI = 'Unpaid'`;

  try {
    const [data] = await db.query(q, [role]);
    return data;
  } catch (error) {
    throw error;
  }
};

module.exports.DB_REVENUE_6_MONTH = async (role) => {
  const q = `
  SELECT
      HD.THANGNAM,
      COALESCE(SUM(HD.HD_TONGTIEN), 0) AS DOANH_THU
  FROM HOA_DON HD
  INNER JOIN THUE_PHONG TP ON HD.TP_ID = TP.TP_ID
  INNER JOIN PHONG P ON TP.P_ID = P.P_ID
  WHERE P.NT_ID IN (?)
  AND HD.HD_TRANGTHAI = 'Paid'
  AND STR_TO_DATE(CONCAT('01/', HD.THANGNAM), '%d/%m/%Y')
      >= DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 5 MONTH), '%Y-%m-01')
  AND STR_TO_DATE(CONCAT('01/', HD.THANGNAM), '%d/%m/%Y')
      < DATE_FORMAT(DATE_ADD(CURDATE(), INTERVAL 1 MONTH), '%Y-%m-01')
  GROUP BY HD.THANGNAM
  ORDER BY STR_TO_DATE(CONCAT('01/', HD.THANGNAM), '%d/%m/%Y') ASC`;

  try {
    const [data] = await db.query(q, [role]);
    return data;
  } catch (error) {
    throw error;
  }
};
