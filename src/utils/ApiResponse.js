class ApiResponse {
    constructor(statusCode, data, message = 'Success') {
        this.statusCode = statusCode;
        this.token = data.token;
        this.isReturn = data.isReturning;
        this.message = message;
        this.data = data;
        this.success = statusCode < 400;
    }
}

module.exports = ApiResponse;