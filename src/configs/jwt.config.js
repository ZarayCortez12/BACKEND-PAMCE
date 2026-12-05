const jwt = require("jsonwebtoken");

// Datos mínimos que viajan dentro de los tokens (y por tanto en las cookies).
// El perfil completo y la lista de roles se consultan en la base de datos;
// así las cabeceras de respuesta del login se mantienen pequeñas.
const datosMinimosToken = (payload) => ({
  id_usuario: payload.id_usuario,
  rol_activo: {
    id_rol: payload.rol_activo.id_rol,
    nombre_rol: payload.rol_activo.nombre_rol,
  },
});

const getToken = (payload) => {
  const expiresInSeconds = 60 * 60; // 60 minutos → 3600segundos

  const token = jwt.sign(
    { data: datosMinimosToken(payload) },
    process.env.JWT_SECRET,
    { expiresIn: expiresInSeconds },
  );

  return {
    token,
    expiresIn: expiresInSeconds,
  };
};

const getTokenData = (token) => {
  return new Promise((resolve, reject) => {
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) {
        console.log(err);
        reject(err);
      } else {
        resolve(decoded);
      }
    });
  });
};

const generateRefreshToken = (payload) => {
  return jwt.sign(
    { data: datosMinimosToken(payload) },
    process.env.REFRESH_SECRET,
    { expiresIn: "7d" },
  );
};

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No autorizado, token requerido" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Token inválido o expirado" });
  }
};

module.exports = {
  getToken,
  getTokenData,
  generateRefreshToken,
  authMiddleware,
};
