import { INITIAL_EVIDENCE_CLIPS, INITIAL_MESSAGES } from '../data/evidenceSeed';

export const initialState = {
  theme: 'dark',
  activeTab: 'evidence',
  activeRoom: 'appeal-hub',
  evidenceList: INITIAL_EVIDENCE_CLIPS,
  filterTag: '',
  searchQuery: '',
  currentPage: 1,
  pageSize: 6,
  messagesByRoom: INITIAL_MESSAGES,
  user: {
    uid: '24520963',
    displayName: 'Nguyễn Hà Linh',
    studentId: '24520963',
    email: '24520963@gm.uit.edu.vn',
    role: 'UIT-S3T Engineer',
    isAuthenticated: true,
    provider: 'uit-student-session',
  },
  pendingConsent: null,
  mcpLogs: [],
  socketConnectionsCreated: 0,
};

export function appReducer(state, action) {
  switch (action.type) {
    case 'TOGGLE_THEME':
      return {
        ...state,
        theme: state.theme === 'dark' ? 'light' : 'dark',
      };

    case 'SET_ACTIVE_TAB':
      return {
        ...state,
        activeTab: action.payload,
      };

    case 'SET_ACTIVE_ROOM':
      return {
        ...state,
        activeRoom: action.payload,
      };

    case 'SET_FILTER_TAG':
      return {
        ...state,
        filterTag: action.payload,
        currentPage: 1,
      };

    case 'SET_SEARCH_QUERY':
      return {
        ...state,
        searchQuery: action.payload,
        currentPage: 1,
      };

    case 'SET_PAGE':
      return {
        ...state,
        currentPage: Math.max(1, action.payload),
      };

    case 'UPDATE_ENDORSEMENT': {
      const { id, endorsements } = action.payload;
      return {
        ...state,
        evidenceList: state.evidenceList.map((clip) =>
          clip._id === id
            ? {
                ...clip,
                endorsements:
                  typeof endorsements === 'number'
                    ? endorsements
                    : clip.endorsements + 1,
              }
            : clip
        ),
      };
    }

    case 'APPEND_MESSAGE': {
      const msg = action.payload;
      const room = msg.roomId || state.activeRoom;
      const existing = state.messagesByRoom[room] || [];
      if (existing.some((m) => m._id === msg._id)) {
        return state;
      }
      return {
        ...state,
        messagesByRoom: {
          ...state.messagesByRoom,
          [room]: [...existing, msg],
        },
      };
    }

    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
      };

    case 'SET_PENDING_CONSENT':
      return {
        ...state,
        pendingConsent: action.payload,
      };

    case 'ADD_MCP_LOG':
      return {
        ...state,
        mcpLogs: [action.payload, ...state.mcpLogs].slice(0, 30),
      };

    case 'INCREMENT_SOCKET_COUNT':
      return {
        ...state,
        socketConnectionsCreated: state.socketConnectionsCreated + 1,
      };

    default:
      return state;
  }
}
