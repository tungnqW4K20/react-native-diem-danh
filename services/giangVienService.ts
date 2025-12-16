import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = "http://localhost:3000/api"; 

export const giangVienService = {
  getProfile: async (giangvien_id: string) => {
    try {
      const token = await AsyncStorage.getItem('token');
      
      const response = await fetch(`${BASE_URL}/giang-vien/profile/${giangvien_id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      const json = await response.json();
      return json;
    } catch (error) {
      console.error("Lỗi getProfile:", error);
      return { success: false, message: "Lỗi kết nối mạng" };
    }
  }
};