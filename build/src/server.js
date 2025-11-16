var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import express from 'express';
import { PORT } from "./configurations/appConfig.js";
import { errorHandler } from "./errorHandler/errorHandler.js";
import { bookRouter } from "./routers/bookRouter.js";
import { connectToDatabase } from './configurations/mongoConfig.js';
export const launchServer = () => __awaiter(void 0, void 0, void 0, function* () {
    const app = express();
    //==================MongoDB Connection=================
    yield connectToDatabase();
    //==================Middleware=================
    app.use(express.json());
    //===================Router====================
    app.use('/api/books', bookRouter);
    app.use((req, res) => {
        console.log(`404: ${req.method} ${req.url}`);
        res.status(404).send("Page not found");
    });
    //==================ErrorHandler===============
    app.use(errorHandler);
    app.listen(PORT, () => {
        console.log(`Server runs at http://localhost:${PORT}`);
    });
});
