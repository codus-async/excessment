import pino from "pino";
import { env } from "./env";

export const logger = pino({
  level: env.logLevel,
  ...(env.isProduction
    ? {}
    : {
        transport: {
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "SYS:standard",
            ignore: "pid,hostname",
          },
        },
      }),
});
