const typeDefs = `
  type Comments {
    _id: ID!
    squirrelUUID: String!
    textContent: String!
    username: String!
    createdAt: String
  }

  type User {
    _id: ID!
    username: String!
    email: String!
    bio: String
    searchhistory: [String!]
    favSquirrels: [String!]
  }

  type Squirrel {
    squirrelUUID: String!
    squirrelName: String
    squirrelImage: String
    primaryFurColor: String!
    highlightFurColor: String
    age: String!
    actions: [String!]!
    sounds: [String!]!
    tailSignals: [String!]!
    humanReactions: [String!]!
    location: String!
    specificLocation: String
    otherActivities: String
    hectare: String!
    shift: String!
    date: String
    x: Float
    y: Float
  }

  type Query {
    getAllUsers: [User]
    findUser(_id: ID!): User
    findComments(_id: ID!): [Comments!]!
    getSquirrels: [Squirrel!]!
    getUserFavorites(username: String!): [Squirrel!]!
    getSingleSquirrel(_id: ID!): Squirrel
  }

  type Mutation {
    createUser(username: String!, email: String!, password: String!, bio: String): User!
    login(email: String!, password: String!): User!
    addFavSquirrels(username: String!, squirrelUUID: String!): User!
    addComment(username: String!, squirrelUUID: String!, textContent: String!): Comments!
  }
`;

export default typeDefs;
