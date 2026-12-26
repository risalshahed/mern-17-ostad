export const seedQuestions = [
  // frontend
  {
    role: "frontend",
    text: "What is the difference between let, const and var in JavaScript?",
    keywords: ["block", "function", "scope", "hoist", "reassign"],
    modelAnswer:
      "var is function scoped and hoisted as undefined, while let and const are block scoped. let can be reassigned, but const cannot.",
  },
  {
    role: "frontend",
    text: "What is a closure in JavaScript?",
    keywords: ["function", "outer", "scope", "variable", "remember"],
    modelAnswer:
      "A closure is a function that remembers the variables of its outer scope, even after the outer function has returned. It is often used to keep data private.",
  },
  {
    role: "frontend",
    text: "What is the difference between props and state in React?",
    keywords: ["parent", "read-only", "component", "update", "re-render"],
    modelAnswer:
      "Props are read-only values passed from a parent, while state is data a component owns and can update. A change in state triggers a re-render.",
  },
  {
    role: "frontend",
    text: "What does the useEffect hook do, and what is its dependency array for?",
    keywords: ["side effect", "render", "dependency", "cleanup", "fetch"],
    modelAnswer:
      "useEffect runs side effects, such as a fetch or a subscription, after render. The dependency array controls when it runs again, and a returned cleanup function runs before the next effect and on unmount.",
  },
  {
    role: "frontend",
    text: "What is the CSS box model?",
    keywords: ["content", "padding", "border", "margin", "box-sizing"],
    modelAnswer:
      "Every element is a box made of content, padding, border and margin. With box-sizing: border-box, the width includes the padding and border.",
  },
  {
    role: "frontend",
    text: "When would you use Flexbox and when would you use CSS Grid?",
    keywords: ["one-dimensional", "two-dimensional", "row", "column", "layout"],
    modelAnswer:
      "Flexbox is one-dimensional and suits items in a single row or column. Grid is two-dimensional and suits a layout that needs rows and columns together.",
  },

  // backend
  {
    role: "backend",
    text: "What is a REST API?",
    keywords: ["http", "resource", "stateless", "url", "json"],
    modelAnswer:
      "A REST API exposes resources through URLs and uses HTTP methods such as GET and POST to work with them. It is stateless and usually exchanges JSON.",
  },
  {
    role: "backend",
    text: "What is middleware in Express.js?",
    keywords: ["function", "request", "response", "next", "authentication"],
    modelAnswer:
      "Middleware is a function with access to the request, the response and next(). It runs before the final handler and is used for tasks like authentication and logging.",
  },
  {
    role: "backend",
    text: "What is the difference between authentication and authorization?",
    keywords: ["identity", "login", "permission", "access", "role"],
    modelAnswer:
      "Authentication verifies a user's identity, for example with a login. Authorization checks permissions to decide what that user can access, often based on a role.",
  },
  {
    role: "backend",
    text: "How does the Node.js event loop handle asynchronous work?",
    keywords: ["single thread", "non-blocking", "callback", "queue", "call stack"],
    modelAnswer:
      "Node.js runs JavaScript on a single thread and hands off I/O so it stays non-blocking. When the work finishes, its callback waits in a queue until the call stack is empty.",
  },
  {
    role: "backend",
    text: "What is a database index, and what is its downside?",
    keywords: ["query", "faster", "scan", "write", "storage"],
    modelAnswer:
      "An index is a sorted data structure that makes a query faster by avoiding a full collection scan. The downside is slower writes and extra storage.",
  },
  {
    role: "backend",
    text: "How should passwords be stored in a database?",
    keywords: ["hash", "salt", "bcrypt", "plain text", "compare"],
    modelAnswer:
      "Never store passwords as plain text; store a hash made with a slow algorithm like bcrypt and a unique salt. At login, compare the entered password with the stored hash.",
  },

  // mern
  {
    role: "mern",
    text: "What are the four parts of the MERN stack, and what does each one do?",
    keywords: ["mongodb", "express", "react", "node", "database"],
    modelAnswer:
      "MongoDB is the database, Express is the web framework for the API, React builds the user interface, and Node.js runs JavaScript on the server.",
  },
  {
    role: "mern",
    text: "How does JWT authentication work in a MERN app?",
    keywords: ["token", "sign", "secret", "cookie", "verify"],
    modelAnswer:
      "After login the server signs a token with a secret and sends it to the browser, ideally in an httpOnly cookie. The server verifies the token on every protected request.",
  },
  {
    role: "mern",
    text: "In MongoDB, when would you embed data and when would you reference it?",
    keywords: ["embed", "reference", "together", "document", "shared"],
    modelAnswer:
      "Embed small data that is always read together with its parent document. Use a reference when the data is large, keeps growing, or is shared by many documents.",
  },
  {
    role: "mern",
    text: "What is Mongoose, and why use it with MongoDB?",
    keywords: ["schema", "model", "validation", "odm", "node"],
    modelAnswer:
      "Mongoose is an ODM for MongoDB and Node.js. It adds a schema, validation and model methods, so data stays consistent and queries are easier to write.",
  },
  {
    role: "mern",
    text: "What is CORS, and why do you often meet it in a MERN app?",
    keywords: ["origin", "browser", "header", "port", "server"],
    modelAnswer:
      "CORS is a browser rule that blocks reading responses from a different origin unless the server allows it with a header. It is common in MERN because React and Express often run on different ports.",
  },
  {
    role: "mern",
    text: "What happens from the moment a user submits a React form until the data is saved in MongoDB?",
    keywords: ["request", "api", "validate", "save", "response", "state"],
    modelAnswer:
      "React sends the form data in an HTTP request to the API, where the server validates it and saves it to MongoDB. The server returns a response and React updates its state to show the result.",
  },
];
