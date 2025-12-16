import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE_URL = "http://localhost:3000/api";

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

    // Flatten: Mỗi LopHocPhan có nhiều BuoiHoc => Tạo list các buổi học
    // CHỈ trả về những buổi học ĐÃ TẠO, không tạo lịch định kỳ ảo
    const allClasses: any[] = [];
    json.data.forEach((lhp: any) => {
      if (lhp.DanhSachBuoiHoc && lhp.DanhSachBuoiHoc.length > 0) {
        lhp.DanhSachBuoiHoc.forEach((buoi: any) => {
          allClasses.push({
            lophocphan_id: lhp.lophocphan_id,
            ten_lophocphan: lhp.ten_lophocphan,
            thu: lhp.thu,
            gio_batdau: lhp.gio_batdau,
            gio_ketthuc: lhp.gio_ketthuc,
            phong: lhp.phong,
            MonHoc: lhp.MonHoc,
            HocKy: lhp.HocKy,
            LopHanhChinh: lhp.LopHanhChinh,
            Lop: lhp.LopHanhChinh || { ten_lop: "Không xác định" },
            lop_hanhchinh_id: lhp.lop_hanhchinh_id,
            ten_lophanhchinh: lhp.ten_lophanhchinh,

            // Thông tin buổi học cụ thể
            buoi_id: buoi.buoi_id,
            ngay: buoi.ngay,
            batdau: buoi.batdau,
            ketthuc: buoi.ketthuc,
            trangthai: buoi.trangthai,
          });
        });
      }
    });

    json.data = allClasses;
    return json;
  },

  async getLichTuan(giangvien_id: string) {
    const res = await fetch(
      `${BASE_URL}/phan-cong/lich-giang-day/tuan?giangvien_id=${giangvien_id}`
    );
    const json = await res.json();
    if (!json.success || !Array.isArray(json.data)) return json;

    const allClasses: any[] = [];
    json.data.forEach((lhp: any) => {
      if (lhp.DanhSachBuoiHoc && lhp.DanhSachBuoiHoc.length > 0) {
        lhp.DanhSachBuoiHoc.forEach((buoi: any) => {
          allClasses.push({
            lophocphan_id: lhp.lophocphan_id,
            thu: lhp.thu,
            gio_batdau: lhp.gio_batdau,
            gio_ketthuc: lhp.gio_ketthuc,
            phong: lhp.phong,
            MonHoc: lhp.MonHoc,
            HocKy: lhp.HocKy,
            LopHanhChinh: lhp.LopHanhChinh,
            Lop: lhp.LopHanhChinh || { ten_lop: "Không xác định" },
            lop_hanhchinh_id: lhp.lop_hanhchinh_id,
            buoi_id: buoi.buoi_id,
            ngay: buoi.ngay,
            batdau: buoi.batdau,
            ketthuc: buoi.ketthuc,
            trangthai: buoi.trangthai,
          });
        });
      }
    });

    json.data = allClasses;
    return json;
  },
};


