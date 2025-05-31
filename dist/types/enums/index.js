"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderStatus = exports.Role = void 0;
var Role;
(function (Role) {
    Role[Role["ADMIN"] = 0] = "ADMIN";
    Role[Role["CHEF"] = 1] = "CHEF";
    Role[Role["WAITER"] = 2] = "WAITER";
    Role[Role["POS_ADMIN"] = 3] = "POS_ADMIN";
    Role[Role["CUSTOMER"] = 4] = "CUSTOMER";
})(Role || (exports.Role = Role = {}));
var OrderStatus;
(function (OrderStatus) {
    OrderStatus[OrderStatus["PENDING"] = 0] = "PENDING";
    OrderStatus[OrderStatus["PREPARING"] = 1] = "PREPARING";
    OrderStatus[OrderStatus["READY"] = 2] = "READY";
    OrderStatus[OrderStatus["DELIVERED"] = 3] = "DELIVERED";
    OrderStatus[OrderStatus["COMPLETED"] = 4] = "COMPLETED";
    OrderStatus[OrderStatus["CANCELLED"] = 5] = "CANCELLED";
})(OrderStatus || (exports.OrderStatus = OrderStatus = {}));
