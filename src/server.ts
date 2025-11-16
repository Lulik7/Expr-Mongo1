import express from 'express'
import {PORT} from "./configurations/appConfig.js";
import {errorHandler} from "./errorHandler/errorHandler.js";
import {bookRouter} from "./routers/bookRouter.js";
import { connectToDatabase } from './configurations/mongoConfig.js';

export const launchServer = async () => {
    const app = express();
    
    //==================MongoDB Connection=================
    await connectToDatabase();

    //==================Middleware=================
    app.use(express.json())

    //===================Router====================
    app.use('/api/books', bookRouter);

    app.use((req, res) => {
        console.log(`404: ${req.method} ${req.url}`);
        res.status(404).send("Page not found")
    })

    //==================ErrorHandler===============
    app.use(errorHandler);

    app.listen(PORT, () => {
        console.log(`Server runs at http://localhost:${PORT}`);
    })
}