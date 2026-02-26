const ordersModel = require('./orders.model');
module.exports = {
  Query: {
    orders: (_, args, contextValue, info) => {
      // contextValue is the variable that holds the context defined when configuring the Appolo Server
      console.log(contextValue); // this line is just to test out the context defined when starting the server
      return ordersModel.getAllOrders();
    },
  },
};
