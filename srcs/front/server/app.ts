import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { env } from "./env";
import { authRouter } from "./routes/auth";
import { teamsRouter } from "./routes/teams";
import { playersRouter } from "./routes/players";
import { coachesRouter } from "./routes/coaches";
import { startAuctionSettlementScheduler, transfersRouter } from "./routes/transfers";
import { footballRouter } from "./routes/football";
import { errorHandler } from "./middleware/error";

export const app = express();

app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN.split(","), credentials: true }));
const jsonParser = express.json({ limit: "100kb" });
app.use((req, res, next) => {
  const gatewayBody = req.apiGateway?.event?.body;
  if (typeof gatewayBody !== "string" || gatewayBody.length === 0) {
    jsonParser(req, res, next);
    return;
  }

  const body = req.apiGateway?.event?.isBase64Encoded
    ? Buffer.from(gatewayBody, "base64")
    : Buffer.from(gatewayBody);
  if (body.byteLength > 100 * 1024) {
    res.status(413).json({ error: "O corpo do pedido excede o limite permitido" });
    return;
  }

  try {
    req.body = JSON.parse(body.toString("utf8"));
  } catch {
    res.status(400).json({ error: "JSON inválido" });
    return;
  }
  next();
});
app.use(cookieParser());

app.get("/health", (_req, res) => res.json({ ok: true }));
app.use("/auth", authRouter);
app.use("/teams", teamsRouter);
app.use("/coaches", coachesRouter);
app.use("/players", playersRouter);
app.use("/transfers", transfersRouter);
app.use("/football", footballRouter);

startAuctionSettlementScheduler();

app.use((_req, res) => res.status(404).json({ error: "Rota não encontrada" }));
app.use(errorHandler);
