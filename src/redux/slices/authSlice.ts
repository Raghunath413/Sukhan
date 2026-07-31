import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { API } from "@/lib/api";

/* ============================
   TYPES
============================ */

interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  role: string;
  isVerified: boolean;
}

interface AuthState {
  user: User | null;
  likedPoems: any[];
  savedPoems: any[];
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

/* ============================
   THUNKS
============================ */

// REGISTER
export const register = createAsyncThunk<User, any>(
  "auth/register",
  async (formData, thunkAPI) => {
    try {
      const { data } = await API.post("/user/register", formData);
      return data.user;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.response?.data?.message);
    }
  }
);

// LOGIN
export const login = createAsyncThunk<User, any>(
  "auth/login",
  async (formData, thunkAPI) => {
    try {
      const { data } = await API.post("/user/login", formData);
      return data.user;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.response?.data?.message);
    }
  }
);

// GOOGLE LOGIN
export const googleAuth = createAsyncThunk<User, string>(
  "auth/google",
  async (token, thunkAPI) => {
    try {
      const { data } = await API.post("/user/google", { token });
      return data.user;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.response?.data?.message);
    }
  }
);

// LOAD USER
export const loadUser = createAsyncThunk<User>(
  "auth/loadUser",
  async (_, thunkAPI) => {
    try {
      const { data } = await API.get("/user/loadUser");
      return data.user;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.response?.data?.message);
    }
  }
);

// LOGOUT
export const logout = createAsyncThunk<boolean>(
  "auth/logout",
  async (_, thunkAPI) => {
    try {
      await API.post("/user/logout");
      return true;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.response?.data?.message);
    }
  }
);

// DELETE PROFILE
export const deleteProfile = createAsyncThunk<boolean>(
  "auth/deleteProfile",
  async (_, thunkAPI) => {
    try {
      await API.delete("/user/profile");
      return true;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.response?.data?.message);
    }
  }
);

// LIKE POEM
export const toggleLike = createAsyncThunk<any, string>(
  "auth/toggleLike",
  async (poemId, thunkAPI) => {
    try {
      const { data } = await API.post(`/user/like/${poemId}`);
      return data;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.response?.data?.message);
    }
  }
);

// SAVE POEM
export const toggleSave = createAsyncThunk<any, string>(
  "auth/toggleSave",
  async (poemId, thunkAPI) => {
    try {
      const { data } = await API.post(`/user/save/${poemId}`);
      return data;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.response?.data?.message);
    }
  }
);

// GET LIKED
export const getLikedPoems = createAsyncThunk<any[]>(
  "auth/getLikedPoems",
  async (_, thunkAPI) => {
    try {
      const { data } = await API.get("/user/likedPoems");
      return data.likedPoems;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.response?.data?.message);
    }
  }
);

// GET SAVED
export const getSavedPoems = createAsyncThunk<any[]>(
  "auth/getSavedPoems",
  async (_, thunkAPI) => {
    try {
      const { data } = await API.get("/user/savedPoems");
      return data.savedPoems;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.response?.data?.message);
    }
  }
);


const isClient = typeof window !== "undefined";

const saveToLocalStorage = (user: User) => {
  if (isClient) {
    localStorage.setItem("sukhan_user", JSON.stringify(user));
  }
};

const removeFromLocalStorage = () => {
  if (isClient) {
    localStorage.removeItem("sukhan_user");
  }
};

const getInitialUser = (): User | null => {
  if (isClient) {
    const saved = localStorage.getItem("sukhan_user");
    return saved ? JSON.parse(saved) : null;
  }
  return null;
};


/* ============================
   SLICE
============================ */

const initialUser = getInitialUser();

const initialState: AuthState = {
  user: initialUser,
  likedPoems: [],
  savedPoems: [],
  loading: false,
  error: null,
  isAuthenticated: !!initialUser,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {},

  extraReducers: (builder) => {
    builder

      // ===== AUTH =====
      .addCase(register.pending, (state) => {
        state.loading = true;
      })
      .addCase(register.fulfilled, (state, action: PayloadAction<User>) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        saveToLocalStorage(action.payload);
      })
      .addCase(register.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(login.pending, (state) => {
        state.loading = true;
      })
      .addCase(login.fulfilled, (state, action: PayloadAction<User>) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        saveToLocalStorage(action.payload);
      })
      .addCase(login.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(loadUser.fulfilled, (state, action: PayloadAction<User>) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        saveToLocalStorage(action.payload);
      })
      .addCase(loadUser.rejected, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        removeFromLocalStorage();
      })

      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.likedPoems = [];
        state.savedPoems = [];
        removeFromLocalStorage();
      })

      // ===== LIKE =====
      .addCase(toggleLike.fulfilled, (state, action) => {
        state.likedPoems = action.payload.likedPoems;
      })

      // ===== SAVE =====
      .addCase(toggleSave.fulfilled, (state, action) => {
        state.savedPoems = action.payload.savedPoems;
      })

      // ===== FETCH =====
      .addCase(getLikedPoems.fulfilled, (state, action: PayloadAction<any[]>) => {
        state.likedPoems = action.payload;
      })

      .addCase(getSavedPoems.fulfilled, (state, action: PayloadAction<any[]>) => {
        state.savedPoems = action.payload;
      })
      .addCase(deleteProfile.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.likedPoems = [];
        state.savedPoems = [];
      });
  },
});

export default authSlice.reducer;