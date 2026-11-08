const db = require("../config/database");

module.exports.SDDV = async () => {
  let q = `
    CREATE TABLE IF NOT EXISTS SDDV (
      THANGNAM VARCHAR(7) NOT NULL,
      TP_ID INT NOT NULL,
      DV_ID INT NOT NULL,
      SDDV_TRANGTHAI VARCHAR(50) DEFAULT 'active',
      PRIMARY KEY (THANGNAM, TP_ID, DV_ID),
      CONSTRAINT SDDV_TP FOREIGN KEY (TP_ID) REFERENCES THUE_PHONG(TP_ID),
      CONSTRAINT SDDV_DV FOREIGN KEY (DV_ID) REFERENCES DICH_VU(DV_ID)
    )`;

  try {
    await db.query(q);
    const [columns] = await db.query("SHOW COLUMNS FROM SDDV");
    const oldColumn = columns.some((item) => item.Field === "SDDV_THANGNAM");
    const newColumn = columns.some((item) => item.Field === "THANGNAM");

    if (oldColumn && !newColumn) {
      await db.query("ALTER TABLE SDDV ADD COLUMN THANGNAM VARCHAR(7) NULL");
    }

    if (oldColumn) {
      await db.query(
        "UPDATE SDDV SET THANGNAM = DATE_FORMAT(SDDV_THANGNAM, '%m/%Y') WHERE THANGNAM IS NULL",
      );
      const [indexes] = await db.query("SHOW INDEX FROM SDDV");
      const primaryColumns = indexes
        .filter((item) => item.Key_name === "PRIMARY")
        .map((item) => item.Column_name);
      if (primaryColumns.includes("SDDV_THANGNAM")) {
        await db.query("ALTER TABLE SDDV DROP PRIMARY KEY");
      }
      await db.query("ALTER TABLE SDDV MODIFY THANGNAM VARCHAR(7) NOT NULL");
      if (!primaryColumns.includes("THANGNAM")) {
        await db.query(
          "ALTER TABLE SDDV ADD PRIMARY KEY (THANGNAM, TP_ID, DV_ID)",
        );
      }
      await db.query("ALTER TABLE SDDV DROP COLUMN SDDV_THANGNAM");
    }
    console.log("Tao bang SDDV thanh cong");
  } catch (error) {
    console.log("Tao bang SDDV that bai", error);
    throw error;
  }
};

module.exports.SELECT = async (find, pagination, role) => {
  const params = [role];
  const conditions = ["PHONG.NT_ID IN (?)"];

  let q = `
    SELECT
      PHONG.P_TEN,
      NT_TEN,
      PHONG.P_ID,
      THUE_PHONG.TP_ID,
      DICH_VU.DV_TEN,
      DICH_VU.DV_ID,
      SDDV.THANGNAM,
      SDDV.SDDV_TRANGTHAI
    FROM SDDV
    INNER JOIN THUE_PHONG
      ON THUE_PHONG.TP_ID = SDDV.TP_ID
    INNER JOIN PHONG
      ON PHONG.P_ID = THUE_PHONG.P_ID
    INNER JOIN DICH_VU
      ON DICH_VU.DV_ID = SDDV.DV_ID
    INNER JOIN NHA_TRO
      ON NHA_TRO.NT_ID = PHONG.NT_ID`;

  if (find.search) {
    conditions.push("PHONG.P_TEN LIKE ?");
    params.push(`%${find.search}%`);
  }

  if (find.status) {
    conditions.push("SDDV.THANGNAM = ?");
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
    SELECT COUNT(*) AS total
    FROM SDDV
    INNER JOIN THUE_PHONG
      ON THUE_PHONG.TP_ID = SDDV.TP_ID
    INNER JOIN PHONG
      ON PHONG.P_ID = THUE_PHONG.P_ID
    INNER JOIN DICH_VU
      ON DICH_VU.DV_ID = SDDV.DV_ID
    INNER JOIN NHA_TRO
      ON NHA_TRO.NT_ID = PHONG.NT_ID`;

  if (find.search) {
    conditions.push("PHONG.P_TEN LIKE ?");
    params.push(`%${find.search}%`);
  }

  if (find.status) {
    conditions.push("SDDV.THANGNAM = ?");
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

module.exports.DELETE_USE_SERVICE = async (TP_ID, DV_ID, THANGNAM) => {
  let q = `
    DELETE FROM SDDV
    WHERE TP_ID = ? AND DV_ID = ? AND THANGNAM = ?`;

  try {
    await db.query(q, [TP_ID, DV_ID, THANGNAM]);
  } catch (error) {
    throw error;
  }
};

module.exports.SELECT_ACTIVE = async (data, key, id, THANGNAM) => {
  const conditions = {
    P_ID: "THUE_PHONG.P_ID",
    TP_ID: "SDDV.TP_ID",
    DV_ID: "SDDV.DV_ID",
    THANGNAM: "SDDV.THANGNAM",
  };

  const column = conditions[key];

  if (!column) {
    throw new Error(`Không hỗ trợ điều kiện tìm kiếm: ${key}`);
  }

  let q = `
    SELECT ${data}
    FROM SDDV
    INNER JOIN THUE_PHONG
      ON SDDV.TP_ID = THUE_PHONG.TP_ID
    WHERE ${column} = ?
      AND SDDV.SDDV_TRANGTHAI = 'active'`;
  const params = [id];

  if (THANGNAM) {
    q += " AND SDDV.THANGNAM = ?";
    params.push(THANGNAM);
  }

  try {
    const [result] = await db.query(q, params);
    return result;
  } catch (error) {
    throw error;
  }
};

module.exports.SIGNUP = async (THANGNAM, TP_ID, DV_ID) => {
  let q = `
    INSERT INTO SDDV (THANGNAM, TP_ID, DV_ID)
    VALUES (?, ?, ?)`;

  try {
    await db.query(q, [THANGNAM, TP_ID, DV_ID]);
  } catch (error) {
    throw error;
  }
};

module.exports.findById = async (key, value) => {
  let q = `SELECT * FROM SDDV WHERE ${key} = ?`;

  try {
    const [data] = await db.query(q, [value]);
    return data;
  } catch (error) {
    throw error;
  }
};

module.exports.Bill = async (TP_ID, THANGNAM) => {
  let q = `
  SELECT DICH_VU.DV_ID, DV_TEN, DV_GIA FROM SDDV
  INNER JOIN DICH_VU
    ON SDDV.DV_ID = DICH_VU.DV_ID
  WHERE TP_ID = ? AND THANGNAM = ? AND SDDV_TRANGTHAI = 'active'`;

  try {
    const [data] = await db.query(q, [TP_ID, THANGNAM]);
    return data;
  } catch (error) {
    throw error;
  }
};

module.exports.UPDATE_STATUS = async (TP_ID, THANGNAM) => {
  let q = `
    UPDATE SDDV
    SET SDDV_TRANGTHAI = 'used'
    WHERE TP_ID = ?
      AND THANGNAM = ?
      AND SDDV_TRANGTHAI = 'active'
  `;

  try {
    await db.query(q, [TP_ID, THANGNAM]);
  } catch (error) {
    throw error;
  }
};
