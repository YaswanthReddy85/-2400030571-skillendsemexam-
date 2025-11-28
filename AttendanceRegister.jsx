import React, { useReducer, useState } from 'react';

// Action types for the reducer
const ACTIONS = {
  ADD_STUDENT: 'ADD_STUDENT',
  REMOVE_STUDENT: 'REMOVE_STUDENT',
  MARK_PRESENT: 'MARK_PRESENT',
  MARK_ABSENT: 'MARK_ABSENT',
  MARK_LEAVE: 'MARK_LEAVE',
  CLEAR_ATTENDANCE: 'CLEAR_ATTENDANCE',
  RESET_ALL: 'RESET_ALL',
  UNDO_ATTENDANCE: 'UNDO_ATTENDANCE'
};

// Initial state
const initialState = {
  students: [],
  attendance: {},
  history: []
};

// Reducer function
function attendanceReducer(state, action) {
  switch (action.type) {
    case ACTIONS.ADD_STUDENT: {
      const studentId = Date.now();
      return {
        ...state,
        students: [...state.students, {
          id: studentId,
          name: action.payload,
          rollNumber: state.students.length + 1
        }],
        attendance: {
          ...state.attendance,
          [studentId]: 'unmarked'
        }
      };
    }

    case ACTIONS.REMOVE_STUDENT: {
      const updatedAttendance = { ...state.attendance };
      delete updatedAttendance[action.payload];
      return {
        ...state,
        students: state.students.filter(s => s.id !== action.payload),
        attendance: updatedAttendance
      };
    }

    case ACTIONS.MARK_PRESENT: {
      const newHistory = [...state.history, {
        studentId: action.payload,
        previousStatus: state.attendance[action.payload],
        timestamp: new Date().toLocaleTimeString()
      }];
      return {
        ...state,
        attendance: {
          ...state.attendance,
          [action.payload]: 'present'
        },
        history: newHistory.slice(-50)
      };
    }

    case ACTIONS.MARK_ABSENT: {
      const newHistory = [...state.history, {
        studentId: action.payload,
        previousStatus: state.attendance[action.payload],
        timestamp: new Date().toLocaleTimeString()
      }];
      return {
        ...state,
        attendance: {
          ...state.attendance,
          [action.payload]: 'absent'
        },
        history: newHistory.slice(-50)
      };
    }

    case ACTIONS.MARK_LEAVE: {
      const newHistory = [...state.history, {
        studentId: action.payload,
        previousStatus: state.attendance[action.payload],
        timestamp: new Date().toLocaleTimeString()
      }];
      return {
        ...state,
        attendance: {
          ...state.attendance,
          [action.payload]: 'leave'
        },
        history: newHistory.slice(-50)
      };
    }

    case ACTIONS.CLEAR_ATTENDANCE: {
      const clearedAttendance = {};
      state.students.forEach(student => {
        clearedAttendance[student.id] = 'unmarked';
      });
      return {
        ...state,
        attendance: clearedAttendance,
        history: []
      };
    }

    case ACTIONS.RESET_ALL: {
      return initialState;
    }

    case ACTIONS.UNDO_ATTENDANCE: {
      if (state.history.length === 0) return state;
      const newHistory = [...state.history];
      const lastAction = newHistory.pop();
      return {
        ...state,
        attendance: {
          ...state.attendance,
          [lastAction.studentId]: lastAction.previousStatus
        },
        history: newHistory
      };
    }

    default:
      return state;
  }
}

// Attendance Status Badge Component
const StatusBadge = ({ status }) => {
  const statusClasses = {
    present: 'badge-present',
    absent: 'badge-absent',
    leave: 'badge-leave',
    unmarked: 'badge-unmarked'
  };

  const statusLabels = {
    present: 'Present',
    absent: 'Absent',
    leave: 'Leave',
    unmarked: 'Unmarked'
  };

  return (
    <span className={`status-badge ${statusClasses[status]}`}>
      {statusLabels[status]}
    </span>
  );
};

// Student Row Component
const StudentRow = ({ student, attendance, dispatch }) => {
  const status = attendance[student.id];
  
  return (
    <tr>
      <td className="roll-number">{student.rollNumber}</td>
      <td className="student-name">{student.name}</td>
      <td className="status-cell">
        <StatusBadge status={status} />
      </td>
      <td className="action-buttons">
        <button
          className={`btn btn-present ${status === 'present' ? 'active' : ''}`}
          onClick={() => dispatch({ type: ACTIONS.MARK_PRESENT, payload: student.id })}
        >
          Present
        </button>
        <button
          className={`btn btn-absent ${status === 'absent' ? 'active' : ''}`}
          onClick={() => dispatch({ type: ACTIONS.MARK_ABSENT, payload: student.id })}
        >
          Absent
        </button>
        <button
          className={`btn btn-leave ${status === 'leave' ? 'active' : ''}`}
          onClick={() => dispatch({ type: ACTIONS.MARK_LEAVE, payload: student.id })}
        >
          Leave
        </button>
        <button
          className="btn btn-remove"
          onClick={() => dispatch({ type: ACTIONS.REMOVE_STUDENT, payload: student.id })}
        >
          Remove
        </button>
      </td>
    </tr>
  );
};

// Main Attendance Register Component
function AttendanceRegister() {
  const [state, dispatch] = useReducer(attendanceReducer, initialState);
  const [studentName, setStudentName] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleAddStudent = () => {
    if (studentName.trim()) {
      dispatch({ type: ACTIONS.ADD_STUDENT, payload: studentName });
      setStudentName('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleAddStudent();
    }
  };

  // Calculate statistics
  const stats = {
    total: state.students.length,
    present: Object.values(state.attendance).filter(s => s === 'present').length,
    absent: Object.values(state.attendance).filter(s => s === 'absent').length,
    leave: Object.values(state.attendance).filter(s => s === 'leave').length,
    unmarked: Object.values(state.attendance).filter(s => s === 'unmarked').length
  };

  return (
    <div className="attendance-register">
      <header className="header">
        <h1>Classroom Attendance Register</h1>
        <p className="date-display">
          Date: {new Date(date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </header>

      <div className="container">
        {/* Add Student Section */}
        <section className="add-student-section">
          <h2>Add Student</h2>
          <div className="input-group">
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter student name"
              className="student-input"
            />
            <button onClick={handleAddStudent} className="btn btn-add">
              + Add Student
            </button>
          </div>
        </section>

        {/* Statistics Section */}
        <section className="stats-section">
          <h2>Attendance Statistics</h2>
          <div className="stats-grid">
            <div className="stat-card stat-total">
              <div className="stat-value">{stats.total}</div>
              <div className="stat-label">Total Students</div>
            </div>
            <div className="stat-card stat-present">
              <div className="stat-value">{stats.present}</div>
              <div className="stat-label">Present</div>
            </div>
            <div className="stat-card stat-absent">
              <div className="stat-value">{stats.absent}</div>
              <div className="stat-label">Absent</div>
            </div>
            <div className="stat-card stat-leave">
              <div className="stat-value">{stats.leave}</div>
              <div className="stat-label">Leave</div>
            </div>
            <div className="stat-card stat-unmarked">
              <div className="stat-value">{stats.unmarked}</div>
              <div className="stat-label">Unmarked</div>
            </div>
          </div>
        </section>

        {/* Attendance Table Section */}
        {state.students.length > 0 ? (
          <section className="attendance-table-section">
            <h2>Student Attendance</h2>
            <table className="attendance-table">
              <thead>
                <tr>
                  <th className="roll-header">Roll No</th>
                  <th className="name-header">Student Name</th>
                  <th className="status-header">Status</th>
                  <th className="actions-header">Actions</th>
                </tr>
              </thead>
              <tbody>
                {state.students.map(student => (
                  <StudentRow
                    key={student.id}
                    student={student}
                    attendance={state.attendance}
                    dispatch={dispatch}
                  />
                ))}
              </tbody>
            </table>
          </section>
        ) : (
          <div className="no-students">
            <p>No students added yet. Add some students to begin taking attendance.</p>
          </div>
        )}

        {/* Control Buttons Section */}
        <section className="control-section">
          <button
            onClick={() => dispatch({ type: ACTIONS.UNDO_ATTENDANCE })}
            className="btn btn-undo"
            disabled={state.history.length === 0}
          >
            Undo Last Action
          </button>
          <button
            onClick={() => dispatch({ type: ACTIONS.CLEAR_ATTENDANCE })}
            className="btn btn-clear"
            disabled={state.students.length === 0}
          >
            Clear Attendance
          </button>
          <button
            onClick={() => dispatch({ type: ACTIONS.RESET_ALL })}
            className="btn btn-reset"
          >
            Reset All
          </button>
        </section>
      </div>
    </div>
  );
}

export default AttendanceRegister;
