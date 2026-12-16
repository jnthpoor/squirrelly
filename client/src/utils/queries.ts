import { gql } from '@apollo/client';

// The fields every list, card, and map dot needs.
const SQUIRREL_SUMMARY = gql`
  fragment SquirrelSummary on Squirrel {
    squirrelUUID
    squirrelName
    primaryFurColor
    age
    actions
    location
    hectare
    shift
    date
    x
    y
  }
`;

export const GET_SQUIRRELS = gql`
  query GetSquirrels {
    getSquirrels {
      ...SquirrelSummary
    }
  }
  ${SQUIRREL_SUMMARY}
`;

export const GET_SINGLE_SQUIRREL = gql`
  query GetSingleSquirrel($_id: ID!) {
    getSingleSquirrel(_id: $_id) {
      ...SquirrelSummary
      highlightFurColor
      sounds
      tailSignals
      humanReactions
      specificLocation
      otherActivities
    }
  }
  ${SQUIRREL_SUMMARY}
`;

export const FIND_COMMENTS = gql`
  query FindComments($_id: ID!) {
    findComments(_id: $_id) {
      _id
      squirrelUUID
      textContent
      username
      createdAt
    }
  }
`;

export const GET_USER_FAVORITES = gql`
  query GetUserFavorites($username: String!) {
    getUserFavorites(username: $username) {
      ...SquirrelSummary
    }
  }
  ${SQUIRREL_SUMMARY}
`;
