const fs = require('fs'); // to read SSL certificate files
const path = require('path'); // to handle file paths
const https = require('https'); // to create a secure server
//const http = require('http'); // simple http server
const express = require('express'); // web framework for Node.js
const cors = require('cors');

const PORT = 8330; // Define the port for the secure server
//const { buildSchema } = require('graphql'); // to build GraphQL schema, no longer needed as we use makeExecutableSchema
// replacing 'express-graphql' with @apollo/server @as-integrations/express5 express cors
// const { graphqlHTTP } = require('express-graphql'); //replaced when comes to using Appolo // Middleware to handle GraphQL requests, to integrate GraphQL with Express
const { ApolloServer } = require('@apollo/server'); // replaces graphqlHTTP from express-graphql
const { expressMiddleware } = require('@as-integrations/express5'); // or '@as-integrations/express4'
const { loadFilesSync } = require('@graphql-tools/load-files'); // to load schema files
const { makeExecutableSchema } = require('@graphql-tools/schema');
//const productsModel = require('./graphql/products/products.model');
//const ordersModel = require('./graphql/orders/orders.model');

// types definitions
const typesArray = loadFilesSync('**/*', {
  extensions: ['graphql'],
}); // all the types needed

const resolversArray = loadFilesSync('**/*', {
  extensions: ['resolvers.js'],
});
//run makeExecutableSchema to create the schema by combining type definitions and resolvers
const schema = makeExecutableSchema({
  typeDefs: typesArray, // Array of loaded type definitions, the order doesn't matter as they will be merged
  resolvers: resolversArray,
});
// Wrap your server setup in an async function
async function startApolloServer() {
  const app = express();
  const server = new ApolloServer({
    schema, // short hand for schema: schema
  });

  // Must await server.start() before applying middleware
  await server.start();

  // Apply the new expressMiddleware, which handles body parsing via express.json() and cors
  // The path is now specified in the app.use call
  app.use(
    '/graphql',
    cors(), // Optional: configure CORS as needed
    express.json(), // Body parser middleware
    expressMiddleware(server, {
      // You can also pass a `context` function(optional) to process req/res and add data to your resolvers, data here are available to all resolvers
      context: async ({ req, res }) => {
        // You can build your context here
        return {
          // Access request headers, etc.
          token: ' req.headers.token', // Example: passing an auth token to the context, which is then return to all resolvers
        };
      },
    })
  );

  https
    .createServer(
      {
        key: fs.readFileSync(path.join(__dirname, 'keys', 'private_key.pem')),
        cert: fs.readFileSync(
          path.join(__dirname, 'keys', 'public_certificate.pem')
        ),
      },
      app
    )
    .listen(PORT, () => {
      console.log(
        `Secure Appolo GRAPHQL server is running on https://localhost:${PORT}`
      );
    });
}

startApolloServer();
