import { gql } from '@apollo/client';

export const ADD_COMMENT = gql`
  mutation AddComment($username: String!, $squirrelUUID: String!, $textContent: String!) {
    addComment(username: $username, squirrelUUID: $squirrelUUID, textContent: $textContent) {
      _id
      squirrelUUID
      textContent
      username
      createdAt
    }
  }
`;

// Toggles: favorites the squirrel, or removes it if it is already a favorite.
export const ADD_FAV_SQUIRREL = gql`
  mutation AddFavSquirrel($username: String!, $squirrelUUID: String!) {
    addFavSquirrels(username: $username, squirrelUUID: $squirrelUUID) {
      username
      favSquirrels
    }
  }
`;

export const ADD_USER = gql`
  mutation CreateUser($username: String!, $email: String!, $password: String!, $bio: String) {
    createUser(username: $username, email: $email, password: $password, bio: $bio) {
      username
      email
      bio
    }
  }
`;

export const LOGIN = gql`
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      username
      email
      bio
    }
  }
`;
