import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE_URL = "http://172.20.80.1:3000/api";

export type PhanCongItemApi = {
  lophocphan_id: string;
  thu: string;
  gio_batdau: string | null;
  gio_ketthuc: string | null;
  phong: string | null;

  MonHoc: {
    ten_mon: string;
    ma_mon: string;
  };

  Lop: {
    ten_lop: string;
  } | null;
};
export const phanCongService = {
  getLichGiangDay: async (hocky_id: string) => {
    const token = await AsyncStorage.getItem("token");
    const userStr = await AsyncStorage.getItem("user");

    if (!userStr) throw new Error("Chưa đăng nhập.");
    console.log("userStr", userStr);
    const user = JSON.parse(userStr);
    console.log("user.giangvien_id", user);
    const giangvien_id = user.GiangVien.giangvien_id;
    const url = `${BASE_URL}/phan-cong/lich-giang-day?giangvien_id=${giangvien_id}&hocky_id=${hocky_id}`;

    const res = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    const json = await res.json();
    if (!json.success || !Array.isArray(json.data)) return json;

    json.data = json.data.map((item: any) => ({
      ...item,
      phancong_id: item.lophocphan_id,
      Lop: item.Lop ?? { ten_lop: "Không xác định" },
    }));

    return json;
  },
  async getLichHomNay(giangvien_id: string) {
    const res = await fetch(
      `${BASE_URL}/phan-cong/lich-giang-day/homnay?giangvien_id=${giangvien_id}`
    );
    const json = await res.json();
    if (!json.success || !Array.isArray(json.data)) return json;

    json.data = json.data.map((item: any) => ({
      ...item,
      Lop: { ten_lop: item.lop_hanhchinh_id ?? "Không xác định" },
    }));

    return json;
  },
};


