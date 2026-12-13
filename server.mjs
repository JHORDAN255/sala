import os from "node:os";
import server from "./sala.mjs";

// Render te da el puerto en process.env.PORT. En tu PC usa 3000.
const port = process.env.PORT || 3000;
server.listen(port, "0.0.0.0", () => {
  console.log("Sala lista en el puerto " + port);
  console.log("  En esta PC:   http://localhost:" + port);
  for (const lista of Object.values(os.networkInterfaces()))
    for (const i of lista || [])
      if (i.family === "IPv4" && !i.internal) console.log("  En tu Wi-Fi:  http://" + i.address + ":" + port);
});
