import { constants } from "../utils/constants.js";

const errorHandler = (err, req, res, next) => {
    const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
    let title = 'Server Error';

    switch (statusCode) {
        case constants.NOT_FOUND:
            title = "Not Found";
            break;
        case constants.INTERNAL_SERVER_ERROR:
            title = "Internal Server Error";
            break;
        case constants.VALIDATION_ERROR:
            title = "Validation Error";
            break;
        case constants.UNAUTHORIZED:
            title = "Unauthorized";
            break;
        case constants.FORBIDDEN:
            title = 'Forbidden';
            break;

        default:
            console.log("No error !");
            break;
    }

    res.status(statusCode).json({
        title: title,
        message: err.message,
        stackTrace: err.stack
    });
}

export default errorHandler;