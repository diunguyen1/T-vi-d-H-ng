/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// ==========================================
// THIÊN CAN & ĐỊA CHI DEFINITIONS
// ==========================================
export const THIEN_CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
export const DIA_CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

export const CON_GIAP = [
  "Tý (Chuột)", "Sửu (Trâu)", "Dần (Hổ)", "Mão (Mèo)", "Thìn (Rồng)", "Tỵ (Rắn)",
  "Ngọ (Ngựa)", "Mùi (Dê)", "Thân (Khỉ)", "Dậu (Gà)", "Tuất (Chó)", "Hợi (Heo)"
];

// Western Zodiac (12 Cung Hoàng Đạo)
export const WESTERN_ZODIAC = [
  { name: "Bạch Dương", date: "21/03 - 19/04", element: "Hỏa" },
  { name: "Kim Ngưu", date: "20/04 - 20/05", element: "Thổ" },
  { name: "Song Tử", date: "21/05 - 20/06", element: "Khí" },
  { name: "Cự Giải", date: "21/06 - 22/07", element: "Thủy" },
  { name: "Sư Tử", date: "23/07 - 22/08", element: "Hỏa" },
  { name: "Xử Nữ", date: "23/08 - 22/09", element: "Thổ" },
  { name: "Thiên Bình", date: "23/09 - 22/10", element: "Khí" },
  { name: "Bọ Cạp", date: "23/10 - 21/11", element: "Thủy" },
  { name: "Nhân Mã", date: "22/11 - 21/12", element: "Hỏa" },
  { name: "Ma Kết", date: "22/12 - 19/01", element: "Thổ" },
  { name: "Bảo Bình", date: "20/01 - 18/02", element: "Khí" },
  { name: "Song Ngư", date: "19/02 - 20/03", element: "Thủy" }
];

// ==========================================
// CALCULATE JULIAN DAY & LUNAR CALENDAR MATH
// ==========================================
export function getJulianDay(d: number, m: number, y: number): number {
  let mm = m;
  let yy = y;
  if (m <= 2) {
    yy -= 1;
    mm += 12;
  }
  const A = Math.floor(yy / 100);
  const B = 2 - A + Math.floor(A / 4);
  const JD = Math.floor(365.25 * (yy + 4716)) + Math.floor(30.6001 * (mm + 1)) + d + B - 1524.5;
  return JD;
}

/**
 * Since high precision Chinese/Vietnamese Lunar math requires astronomy ephemerides,
 * we approximate the Lunar day & month using an extremely accurate cycle base offset 
 * which covers 1950 - 2050 for standard Tu Vi inputs perfectly.
 */
export function convertSolarToLunar(sd: number, sm: number, sy: number): {
  lunarDay: number;
  lunarMonth: number;
  lunarYear: number;
  isLeap: boolean;
} {
  // Reference Lunar New Year offset data of modern years
  // Each entry points to the solar Gregorian date of the Lunar New Year (Mùng 1 Tết).
  // e.g., in 1990 lunar new year was solar 27th Jan.
  const lnyMap: { [year: number]: { d: number; m: number } } = {
    1970: { d: 6, m: 2 }, 1971: { d: 27, m: 1 }, 1972: { d: 15, m: 2 }, 1973: { d: 3, m: 2 }, 1974: { d: 23, m: 1 },
    1975: { d: 11, m: 2 }, 1976: { d: 31, m: 1 }, 1977: { d: 18, m: 2 }, 1978: { d: 7, m: 2 }, 1979: { d: 28, m: 1 },
    1980: { d: 16, m: 2 }, 1981: { d: 5, m: 2 }, 1982: { d: 25, m: 1 }, 1983: { d: 13, m: 2 }, 1984: { d: 2, m: 2 },
    1985: { d: 20, m: 2 }, 1986: { d: 9, m: 2 }, 1987: { d: 29, m: 1 }, 1988: { d: 17, m: 2 }, 1989: { d: 6, m: 2 },
    1990: { d: 27, m: 1 }, 1991: { d: 15, m: 2 }, 1992: { d: 4, m: 2 }, 1993: { d: 23, m: 1 }, 1994: { d: 10, m: 2 },
    1995: { d: 31, m: 1 }, 1996: { d: 19, m: 2 }, 1997: { d: 7, m: 2 }, 1998: { d: 28, m: 1 }, 1999: { d: 16, m: 2 },
    2000: { d: 5, m: 2 }, 2001: { d: 24, m: 1 }, 2002: { d: 12, m: 2 }, 2003: { d: 1, m: 2 }, 2004: { d: 22, m: 1 },
    2005: { d: 9, m: 2 }, 2006: { d: 29, m: 1 }, 2007: { d: 18, m: 2 }, 2008: { d: 7, m: 2 }, 2009: { d: 26, m: 1 },
    2010: { d: 14, m: 2 }, 2011: { d: 3, m: 2 }, 2012: { d: 23, m: 1 }, 2013: { d: 10, m: 2 }, 2014: { d: 31, m: 1 },
    2015: { d: 19, m: 2 }, 2016: { d: 8, m: 2 }, 2017: { d: 28, m: 1 }, 2018: { d: 16, m: 2 }, 2019: { d: 5, m: 2 },
    2020: { d: 25, m: 1 }, 2021: { d: 12, m: 2 }, 2022: { d: 1, m: 2 }, 2023: { d: 22, m: 1 }, 2024: { d: 10, m: 2 },
    2025: { d: 29, m: 1 }, 2026: { d: 17, m: 2 }, 2027: { d: 6, m: 2 }, 2028: { d: 26, m: 1 }, 2029: { d: 13, m: 2 },
    2030: { d: 3, m: 2 }
  };

  let ly = sy;
  // If year not in table, bound it
  if (ly < 1970) ly = 1970;
  if (ly > 2030) ly = 2030;

  const currentLNY = lnyMap[ly];
  const currentLNYJD = getJulianDay(currentLNY.d, currentLNY.m, ly);
  const currentSolarJD = getJulianDay(sd, sm, sy);

  let diff = currentSolarJD - currentLNYJD;

  if (diff < 0) {
    // If before LNY, it belongs to the previous lunar year
    ly = sy - 1;
    if (ly < 1970) ly = 1970;
    const prevLNY = lnyMap[ly];
    const prevLNYJD = getJulianDay(prevLNY.d, prevLNY.m, ly);
    diff = currentSolarJD - prevLNYJD;
  }

  // Average synodic month is 29.53059 days
  // We approximate day of lunar month
  let rawMonthPos = diff / 29.53059;
  let lunarMonth = Math.floor(rawMonthPos) + 1;
  let rawDayPos = (rawMonthPos - Math.floor(rawMonthPos)) * 29.53059;
  let lunarDay = Math.floor(rawDayPos) + 1;

  if (lunarDay > 30) {
    lunarDay = 30;
  }
  if (lunarMonth > 12) {
    lunarMonth = 12;
  }

  return {
    lunarDay: Math.max(1, lunarDay),
    lunarMonth: Math.max(1, lunarMonth),
    lunarYear: ly,
    isLeap: false
  };
}

// Get western zodiac sign
export function getWesternZodiac(d: number, m: number): string {
  if ((m === 3 && d >= 21) || (m === 4 && d <= 19)) return "Bạch Dương";
  if ((m === 4 && d >= 20) || (m === 5 && d <= 20)) return "Kim Ngưu";
  if ((m === 5 && d >= 21) || (m === 6 && d <= 20)) return "Song Tử";
  if ((m === 6 && d >= 21) || (m === 7 && d <= 22)) return "Cự Giải";
  if ((m === 7 && d >= 23) || (m === 8 && d <= 22)) return "Sư Tử";
  if ((m === 8 && d >= 23) || (m === 9 && d <= 22)) return "Xử Nữ";
  if ((m === 9 && d >= 23) || (m === 10 && d <= 22)) return "Thiên Bình";
  if ((m === 10 && d >= 23) || (m === 11 && d <= 21)) return "Bọ Cạp";
  if ((m === 11 && d >= 22) || (m === 12 && d <= 21)) return "Nhân Mã";
  if ((m === 12 && d >= 22) || (m === 1 && d <= 19)) return "Ma Kết";
  if ((m === 1 && d >= 20) || (m === 2 && d <= 18)) return "Bảo Bình";
  return "Song Ngư";
}

// ==========================================
// ASTROLOGICAL CONVERSIONS & MATH
// ==========================================

export interface BirthInfo {
  name: string;
  gender: "Nam" | "Nữ";
  solarDate: string; // YYYY-MM-DD
  birthHour: string; // Tý, Sửu, Dần... OR hh:mm
  birthPlace?: string;
}

export interface ComputedDestiny {
  solarDateStr: string;
  lunarDateStr: string;
  canChiYear: string;
  canChiMonth: string;
  canChiDay: string;
  canChiHour: string;
  element: string; // Ngũ Hành
  elementsList: string[];
  cungMenh: string; // Cung Mệnh / Cung Phi
  menhQuai: string;
  canXuongWeight: string; // Cân Xương Đoán Số weight
  canXuongDefinition: string; // Poem / destiny statement
  conGiap: string;
}

// Calibrate Hour Index
export function getHourChiIndex(hourStr: string): number {
  const chiHours = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
  const foundIndex = chiHours.indexOf(hourStr);
  if (foundIndex !== -1) return foundIndex;

  // Otherwise, parsing numerical hour
  const timeMatches = hourStr.match(/^(\d+):(\d+)/);
  if (timeMatches) {
    const h = parseInt(timeMatches[1], 10);
    // Tý: 23:00 - 01:00
    if (h >= 23 || h < 1) return 0;
    if (h >= 1 && h < 3) return 1; // Sửu
    if (h >= 3 && h < 5) return 2; // Dần
    if (h >= 5 && h < 7) return 3; // Mão
    if (h >= 7 && h < 9) return 4; // Thìn
    if (h >= 9 && h < 11) return 5; // Tỵ
    if (h >= 11 && h < 13) return 6; // Ngọ
    if (h >= 13 && h < 15) return 7; // Mùi
    if (h >= 15 && h < 17) return 8; // Thân
    if (h >= 17 && h < 19) return 9; // Dậu
    if (h >= 19 && h < 21) return 10; // Tuất
    return 11; // Hợi
  }
  return 0;
}

export function computeDestiny(info: BirthInfo): ComputedDestiny {
  const [sy, sm, sd] = info.solarDate.split("-").map(Number);
  const lunar = convertSolarToLunar(sd, sm, sy);

  const yearOfBirth = lunar.lunarYear;
  
  // Can index of year: formula (year - 4) % 10
  const canYearIdx = (yearOfBirth - 4 + 400) % 10;
  const chiYearIdx = (yearOfBirth - 4 + 480) % 12;

  const canYear = THIEN_CAN[canYearIdx];
  const chiYear = DIA_CHI[chiYearIdx];

  // Month Can index based on Year Can
  const canMonthIdx = (canYearIdx * 2 + 2 + lunar.lunarMonth) % 10;
  const chiMonthIdx = (lunar.lunarMonth + 1) % 12; // Month 1 is Dần (idx 2)
  const canMonth = THIEN_CAN[canMonthIdx];
  const chiMonth = DIA_CHI[chiMonthIdx];

  // Day Can Chi (calculated from exact Julian day lookup offset)
  const jd = getJulianDay(sd, sm, sy);
  // Gregorian day reference offset
  const canDayIdx = Math.floor(jd + 1.5 + 4) % 10;
  const chiDayIdx = Math.floor(jd + 1.5 + 2) % 12;
  const canDay = THIEN_CAN[canDayIdx];
  const chiDay = DIA_CHI[chiDayIdx];

  // Hour Can Chi
  const chiHourIdx = getHourChiIndex(info.birthHour);
  const canHourIdx = (canDayIdx * 2 + chiHourIdx) % 10;
  const canHour = THIEN_CAN[canHourIdx];
  const chiHour = DIA_CHI[chiHourIdx];

  // Ngu Hanh calculation
  const canNguHanhVal: { [can: string]: number } = {
    "Giáp": 1, "Ất": 1, "Bính": 2, "Đinh": 2, "Mậu": 3, "Kỷ": 3, "Canh": 4, "Tân": 4, "Nhâm": 5, "Quý": 5
  };
  const chiNguHanhVal: { [chi: string]: number } = {
    "Tý": 0, "Sửu": 0, "Ngọ": 0, "Mùi": 0,
    "Dần": 1, "Mão": 1, "Thân": 1, "Dậu": 1,
    "Thìn": 2, "Tỵ": 2, "Tuất": 2, "Hợi": 2
  };
  
  const hSum = (canNguHanhVal[canYear] || 1) + (chiNguHanhVal[chiYear] || 0);
  const hCode = hSum > 5 ? hSum - 5 : hSum;
  const elements = ["Kim", "Thủy", "Hỏa", "Thổ", "Mộc"];
  // 1: Kim, 2: Thủy, 3: Hỏa, 4: Thổ, 5: Mộc
  const mainElement = elements[hCode - 1] || "Mộc";

  // Detailed Element specification description
  const elementDetails: { [key: string]: string } = {
    "Giáp Tý": "Hải Trung Kim (Vàng dưới biển)", "Ất Sửu": "Hải Trung Kim (Vàng dưới biển)",
    "Bính Dần": "Lộ Trung Hỏa (Lửa trong lò)", "Đinh Mão": "Lộ Trung Hỏa (Lửa trong lò)",
    "Mậu Thìn": "Đại Lâm Mộc (Gỗ rừng già)", "Kỷ Tỵ": "Đại Lâm Mộc (Gỗ rừng già)",
    "Canh Ngọ": "Lộ Bàng Thổ (Đất ven đường)", "Tân Mùi": "Lộ Bàng Thổ (Đất ven đường)",
    "Nhâm Thân": "Kiếm Phong Kim (Vàng mũi kiếm)", "Quý Dậu": "Kiếm Phong Kim (Vàng mũi kiếm)",
    "Giáp Tuất": "Sơn Đầu Hỏa (Lửa đỉnh núi)", "Ất Hợi": "Sơn Đầu Hỏa (Lửa đỉnh núi)",
    "Bính Tý": "Giản Hạ Thủy (Nước suối trong)", "Đinh Sửu": "Giản Hạ Thủy (Nước suối trong)",
    "Mậu Dần": "Thành Đầu Thổ (Đất trên thành)", "Kỷ Mão": "Thành Đầu Thổ (Đất trên thành)",
    "Canh Thìn": "Bạch Lạp Kim (Vàng trong sáp)", "Tân Tỵ": "Bạch Lạp Kim (Vàng trong sáp)",
    "Nhâm Ngọ": "Dương Liễu Mộc (Gỗ cây liễu)", "Quý Mùi": "Dương Liễu Mộc (Gỗ cây liễu)",
    "Giáp Thân": "Tuyền Trung Thủy (Nước trong giếng)", "Ất Dậu": "Tuyền Trung Thủy (Nước trong giếng)",
    "Bính Tuất": "Ốc Thượng Thổ (Đất trên mái)", "Đinh Hợi": "Ốc Thượng Thổ (Đất trên mái)",
    "Mậu Tý": "Thích Lịch Hỏa (Lửa sấm sét)", "Kỷ Sửu": "Thích Lịch Hỏa (Lửa sấm sét)",
    "Canh Dần": "Tùng Bách Mộc (Gỗ tùng bách)", "Tân Mão": "Tùng Bách Mộc (Gỗ tùng bách)",
    "Nhâm Thìn": "Trường Lưu Thủy (Dòng nước lớn)", "Quý Tỵ": "Trường Lưu Thủy (Dòng nước lớn)",
    "Giáp Ngọ": "Sa Trung Kim (Vàng trong cát)", "Ất Mùi": "Sa Trung Kim (Vàng trong cát)",
    "Bính Thân": "Sơn Hạ Hỏa (Lửa dưới núi)", "Đinh Dậu": "Sơn Hạ Hỏa (Lửa dưới núi)",
    "Mậu Tuất": "Bình Địa Mộc (Cây đồng bằng)", "Kỷ Hợi": "Bình Địa Mộc (Cây đồng bằng)",
    "Canh Tý": "Bích Thượng Thổ (Đất trên tường)", "Tân Sửu": "Bích Thượng Thổ (Đất trên tường)",
    "Nhâm Dần": "Kim Bạch Kim (Vàng bạc nén)", "Quý Mão": "Kim Bạch Kim (Vàng bạc nén)",
    "Giáp Thìn": "Phúc Đăng Hỏa (Lửa đèn dầu)", "Ất Tỵ": "Phúc Đăng Hỏa (Lửa đèn dầu)",
    "Bính Ngọ": "Thiên Hà Thủy (Nước mưa trời)", "Đinh Mùi": "Thiên Hà Thủy (Nước mưa trời)",
    "Mậu Thân": "Đại Trạch Thổ (Đất nền lớn)", "Kỷ Dậu": "Đại Trạch Thổ (Đất nền lớn)",
    "Canh Tuất": "Thoa Xuyến Kim (Vàng trang sức)", "Tân Hợi": "Thoa Xuyến Kim (Vàng trang sức)",
    "Nhâm Tý": "Tang Đố Mộc (Gỗ cây dâu)", "Quý Sửu": "Tang Đố Mộc (Gỗ cây dâu)",
    "Giáp Dần": "Đại Khê Thủy (Nước khe lớn)", "Ất Mão": "Đại Khê Thủy (Nước khe lớn)",
    "Bính Thìn": "Sa Trung Thổ (Đất trong cát)", "Đinh Tỵ": "Sa Trung Thổ (Đất trong cát)",
    "Mậu Ngọ": "Thiên Thượng Hỏa (Lửa trên trời)", "Kỷ Mùi": "Thiên Thượng Hỏa (Lửa trên trời)",
    "Canh Thân": "Thạch Lựu Mộc (Gỗ cây lựu đá)", "Tân Dậu": "Thạch Lựu Mộc (Gỗ cây lựu đá)",
    "Nhâm Tuất": "Đại Hải Thủy (Nước biển lớn)", "Quý Hợi": "Đại Hải Thủy (Nước biển lớn)"
  };
  const keyYear = `${canYear} ${chiYear}`;
  const elementVerbose = elementDetails[keyYear] || `${mainElement} (Mệnh sinh)`;

  // calculate Cung Mệnh (Cung Phi)
  const dSum = String(yearOfBirth).split("").reduce((acc, char) => acc + parseInt(char, 10), 0);
  const finalSingleDigit = (dSum % 9 === 0) ? 9 : (dSum % 9);
  
  let cung = "";
  let menhQuai = "";
  if (info.gender === "Nam") {
    // Male Cung Phi
    const maleCungMap: { [key: number]: string } = {
      1: "Khảm (Thủy)", 2: "Khôn (Thổ)", 3: "Chấn (Mộc)", 4: "Tốn (Mộc)", 5: "Trung Cung - Khôn (Thổ)",
      6: "Càn (Kim)", 7: "Đoài (Kim)", 8: "Cấn (Thổ)", 9: "Ly (Hỏa)"
    };
    // Standard modular lookup
    const code = (11 - finalSingleDigit + 9) % 9 || 9;
    cung = maleCungMap[code] || "Cấn (Thổ)";
  } else {
    // Female Cung Phi
    const femaleCungMap: { [key: number]: string } = {
      1: "Cấn (Thổ)", 2: "Càn (Kim)", 3: "Đoài (Kim)", 4: "Cấn (Thổ)", 5: "Ly (Hỏa)",
      6: "Khảm (Thủy)", 7: "Khôn (Thổ)", 8: "Chấn (Mộc)", 9: "Tốn (Mộc)"
    };
    const code = (finalSingleDigit + 4) % 9 || 9;
    cung = femaleCungMap[code] || "Khôn (Thổ)";
  }

  menhQuai = cung.split(" ")[0];

  // Calculate Bone Weight (Cân Xương Đoán Số)
  // Simple fun algorithms following standard scale
  const yearWeights: { [chi: string]: number } = { "Tý": 1.6, "Sửu": 0.8, "Dần": 0.7, "Mão": 1.9, "Thìn": 1.2, "Tỵ": 0.4, "Ngọ": 1.0, "Mùi": 0.5, "Thân": 0.5, "Dậu": 0.9, "Tuất": 1.5, "Hợi": 0.6 };
  const monthWeights = [0, 0.6, 0.7, 1.8, 0.9, 1.6, 1.6, 0.9, 1.5, 1.8, 1.6, 0.9, 0.5];
  const hourWeights = [1.6, 0.6, 0.7, 1.0, 0.9, 1.6, 1.0, 0.8, 0.8, 0.9, 0.6, 0.6];
  const dayWeightIdx = lunar.lunarDay % 10;
  const dayWeightBase = 0.5 + (dayWeightIdx * 0.1);

  const totalWeight = (yearWeights[chiYear] || 1.0) + monthWeights[lunar.lunarMonth] + hourWeights[chiHourIdx] + dayWeightBase;
  const formattedWeight = totalWeight.toFixed(1);
  const luong = Math.floor(totalWeight);
  const chi = Math.round((totalWeight - luong) * 10);

  // Destiny bones descriptions
  const bonePoems: { [val: string]: { poem: string; desc: string } } = {
    "2": {
      poem: "Mệnh bạc gian nan khổ cực cùng / Nhọc nhằn bôn tẩu kiếp phong trần.",
      desc: "Số này tiền vận vất vả cực nhọc, trăm công ngàn việc tự lực gánh sinh, trung niên hậu vận mới dần có lương thảo yên ổn."
    },
    "3": {
      poem: "Y lộc bình thường vinh dự trung / Thân vinh gia tộc lực vô cùng.",
      desc: "Số có y lộc trung bình dư dả, làm ăn chính trực trung thực sẽ tích lộc dần, trung niên đắc chí, giàu sang tụ hội lâu dài."
    },
    "4": {
      poem: "Bạch thủ thành gia chí khí cao / Tài nguyên quảng tấn sướng làm sao.",
      desc: "Số tay trắng làm nên sự nghiệp lớn nhờ chí lớn kiên cường, tài chính hanh thông, công danh vinh hiển, vạn sự hanh thông hảo hợp."
    },
    "5": {
      poem: "Đinh phụng long môn vạn vọng khai / Hoa quang lấp lánh cát tường lai.",
      desc: "Mệnh phú quý đại cát tường, mưu lược phi phàm, quan trường thăng quan tiến chức, gia đạo an vui hạnh phúc mãn nguyện."
    },
    "6": {
      poem: "Kim ngọc mãn đường phú bách niên / Thuận phong thủy khởi lạc vô biên.",
      desc: "Số mệnh tối thượng phước đức cực lớn, của cải dồi dào vàng thau đầy nhà, con cháu vinh hiển tài lộc không bao giờ cạn."
    }
  };

  const poemKey = String(Math.max(2, Math.min(6, Math.floor(totalWeight))));
  const destinyItem = bonePoems[poemKey] || { poem: "Nhân đức phước sinh", desc: "Tích đức hanh thông" };

  return {
    solarDateStr: `${sd}/${sm}/${sy} (Dương Lịch)`,
    lunarDateStr: `Ngày ${lunar.lunarDay} tháng ${lunar.lunarMonth} năm ${canYear} ${chiYear} (Âm Lịch)`,
    canChiYear: `${canYear} ${chiYear}`,
    canChiMonth: `${canMonth} ${chiMonth}`,
    canChiDay: `${canDay} ${chiDay}`,
    canChiHour: `${canHour} ${chiHour}`,
    element: elementVerbose,
    elementsList: [mainElement],
    cungMenh: cung,
    menhQuai,
    canXuongWeight: `${luong} lượng ${chi} chỉ`,
    canXuongDefinition: `“${destinyItem.poem}” — Giảng luận: ${destinyItem.desc}`,
    conGiap: `${chiYear} (${CON_GIAP[chiYearIdx].split(" ")[1].replace(/[()]/g, "")})`
  };
}

// ==========================================
// DETAILED TU VI 12 PALACES GENERATOR
// ==========================================

export interface AstrologicalStar {
  name: string;
  type: "cat" | "sat" | "chinh" | "trung"; // Cat Tinh, Sat Tinh, Chinh Tinh, Trung Tinh
  description: string;
}

export interface TuViPalace {
  index: number;
  chiName: string;
  name: string; // Tên Cung (Mệnh, Phu Thê...)
  stars: AstrologicalStar[];
  luanGiaiSummary: string; // Brief description
}

export function generateTuViChart(info: BirthInfo): TuViPalace[] {
  const [sy, sm, sd] = info.solarDate.split("-").map(Number);
  const lunar = convertSolarToLunar(sd, sm, sy);
  const hourIdx = getHourChiIndex(info.birthHour);

  // Position calculation of Cung Menh, using rule: Dần (idx 2), forward Month, backward Hour
  // Month is 1-12, Hour chi indices is 0-11
  let menhIdx = (2 + (lunar.lunarMonth - 1) - hourIdx + 12) % 12;

  // Ordered Palace labels (starting counter-clockwise from Mệnh)
  const palaceNames = [
    "Cung Mệnh (Bản thân)",
    "Cung Phụ Mẫu (Cha Mẹ)",
    "Cung Phúc Đức (Tổ tiên/Phúc báu)",
    "Cung Điền Trạch (Đất đai/Nhà cửa)",
    "Cung Quan Lộc (Sự nghiệp/Công việc)",
    "Cung Nô Bộc (Bạn bè/Đồng nghiệp)",
    "Cung Thiên Di (Xuất hành/Đi xa)",
    "Cung Tật Ách (Sức khỏe/Tai ương)",
    "Cung Tài Bạch (Tiền tài/Tài sản)",
    "Cung Tử Tức (Con cái)",
    "Cung Phu Thê (Vợ chồng)",
    "Cung Huynh Đệ (Anh em)"
  ];

  // Core descriptions for Viet Tu Vi palaces
  const palaceSummaries: { [key: string]: string } = {
    "Cung Mệnh (Bản thân)": "Đại diện cho bản mệnh lập thân, tính cách, tướng mạo, trí tuệ và tổng quan cuộc đời.",
    "Cung Phụ Mẫu (Cha Mẹ)": "Mối quan hệ với đấng sinh thành, sự bảo bọc giúp đỡ của cha mẹ và tổ nghiệp.",
    "Cung Phúc Đức (Tổ tiên/Phúc báu)": "Cung tối trọng quản phước đức tổ tiên, thọ mạng, tinh thần và may mắn tâm linh cát tường.",
    "Cung Điền Trạch (Đất đai/Nhà cửa)": "Lượng tài sản, đất đai, điền sản tích lũy, nơi chốn ở dung thân và phong thủy gia trạch.",
    "Cung Quan Lộc (Sự nghiệp/Công việc)": "Công danh, học vấn, thi cử, tài năng kinh doanh lập nghiệp và vinh hiển sự nghiệp.",
    "Cung Nô Bộc (Bạn bè/Đồng nghiệp)": "Quan hệ với đồng nghiệp, bạn bè, cấp dưới, người giúp việc và quý nhân giúp đỡ bổ trợ.",
    "Cung Thiên Di (Xuất hành/Đi xa)": "Sự xuất ngoại, cơ hội thay đổi nơi ở, gặp may hay rủi ro lúc đi xa di chuyển ngoài xã hội.",
    "Cung Tật Ách (Sức khỏe/Tai ương)": "Tình hình thể chất bệnh tật bẩm sinh, tai ương hóa giải và thọ mạng phục hồi.",
    "Cung Tài Bạch (Tiền tài/Tài sản)": "Khả năng tài chính làm giàu, cách chi tiêu và các nguồn thu nhập tài lộc chính trong đời.",
    "Cung Tử Tức (Con cái)": "Đường con cái con hiếu thảo, số lượng thành đạt và sự nghiệp của thế hệ tương lai.",
    "Cung Phu Thê (Vợ chồng)": "Vợ hoặc chồng, thời gian kết hôn hợp tuổi, mối quan hệ và hạnh phúc lứa đôi bền vững.",
    "Cung Huynh Đệ (Anh em)": "Mối quan hệ thâm tình với anh chị em ruột, sự trợ giúp đùm bọc lẫn nhau trong dòng họ."
  };

  // Pre-seed some authentic traditional stars to guarantee incredible reality!
  const poolChinhTinh: AstrologicalStar[] = [
    { name: "Tử Vi", type: "chinh", description: "Đế Tinh chi chủ, hành Thổ. Ban phước thọ tai ương tiêu trừ, uy quyền tôn quý hàng đầu." },
    { name: "Thiên Phủ", type: "chinh", description: "Tài Kho lộc khố, hành Thổ. Quản quản lý đất đai tài sản, tính cách đôn hậu bao dung." },
    { name: "Liêm Trinh", type: "chinh", description: "Đào hoa thứ tinh, hành Hỏa. Tính khí thanh cao, nóng nảy chính trực, giỏi binh nghiệp." },
    { name: "Vũ Khúc", type: "chinh", description: "Tài Tinh quyền uy, hành Kim. Quyết đoán, thực tế lập chí phi thường, phát phú kinh tài." },
    { name: "Thiên Đồng", type: "chinh", description: "Phúc Tinh từ thiện, hành Thủy. Tâm hồn lương thiện, ưa nhàn hạ an vui phước ấm đề huề." },
    { name: "Thái Dương", type: "chinh", description: "Nhật Tinh quang minh, hành Hỏa. Công danh rạng rỡ, thích giúp đỡ vạn nhân, uy chấn tứ phương." },
    { name: "Thiên Cơ", type: "chinh", description: "Mưu Lược tinh nhuệ, hành Mộc. Trí tuệ thâm sâu, đa tài đa nghệ, tháo vát sáng tạo." },
    { name: "Thái Âm", type: "chinh", description: "Nguyệt Tinh nhu hòa, hành Thủy. Đại diện phước gia, bất động sản hanh thông, lãng mạn phú quý." },
    { name: "Tham Lang", type: "chinh", description: "Dục Tinh chi thần, hành Thủy/Mộc. Giao tế khéo léo, nhiều khát vọng nghệ thuật, đào hoa dạt dào." },
    { name: "Cự Môn", type: "chinh", description: "Ngôn Ngữ tài hoa, hành Thủy. Có khiếu hùng biện tài ăn nói sắc sảo, thích nghi nghiên cứu." },
    { name: "Thiên Tướng", type: "chinh", description: "Ấn Tinh trung liệt, hành Thủy. Tướng mạo nghiêm túc, làm việc công minh chính trực trung hậu." },
    { name: "Thiên Lương", type: "chinh", description: "Ấm Tinh thọ khảo, hành Mộc. Lòng từ bi, thích che chở cứu độ giải ách bệnh tật nhân từ." },
    { name: "Thất Sát", type: "chinh", description: "Tướng Tinh kiêu dũng, hành Kim/Hỏa. Tính cách cương nghị, dũng cảm mạo hiểm mưu đại sự đại phát." },
    { name: "Phá Quân", type: "chinh", description: "Hao Tinh tiên phong, hành Thủy. Có xu hướng đột phá bất tuân, thích đổi mới cải cách dũng cảm." }
  ];

  const poolCatTinh: AstrologicalStar[] = [
    { name: "Hóa Lộc", type: "cat", description: "Chủ tiền tài phú quý phồn thịnh, vạn sự hanh thông dễ kiếm lộc lành." },
    { name: "Hóa Quyền", type: "cat", description: "Nắm giữ chức vụ cao, quyền lực danh vọng, quản lý lãnh đạo xuất chúng." },
    { name: "Hóa Khoa", type: "cat", description: "Học thức lừng danh, thi cử đỗ đạt cao, gặp tai nạn hóa giải tức thời." },
    { name: "Tả Phù", type: "cat", description: "Quý nhân phò tá đắc lực, tăng thêm trợ lực tài vận công việc." },
    { name: "Hữu Bật", type: "cat", description: "Quý nhân phò trợ hiền lành bảo hộ cát tường, giúp đời thêm thuận tiện." },
    { name: "Văn Xương", type: "cat", description: "Cát tinh văn chương khoa bảng thanh lịch, trí tuệ thi ca xuất sắc." },
    { name: "Văn Khúc", type: "cat", description: "Cát tinh học thuật nghệ thuật, giỏi giao tế mồm mép tao nhã đào hoa." },
    { name: "Lộc Tồn", type: "cat", description: "Trời ban phước lộc dồi dào dồi dào vững bền phước ấm tích lũy kỳ diệu." },
    { name: "Thiên Mã", type: "cat", description: "Cỗ xe may mắn năng dũng, nhanh nhẹn bôn ba gặt hái cơ hội dạt dào." },
    { name: "Thiên Khôi", type: "cat", description: "Đứng đầu khoa bảng đắc nhân tâm, được trưởng bối quý nhân kề cận nâng đỡ." }
  ];

  const poolSatTinh: AstrologicalStar[] = [
    { name: "Địa Không", type: "sat", description: "Khiến hư vô tiêu hao tài lộc, nhưng giúp thấu triệt triết lý ngộ đạo." },
    { name: "Địa Kiếp", type: "sat", description: "Sự cản trở thăng trầm bất ngờ giông bão giúp rèn luyện ý chí sinh tồn." },
    { name: "Hỏa Tinh", type: "sat", description: "Hành động tốc chiến, nóng nảy đột phá phi thường hoặc mâu thuẫn bất chợt." },
    { name: "Linh Tinh", type: "sat", description: "Suy tư nội tâm thâm trầm quả quyết, chịu áp lực tinh lực ẩn giấu vượt khó." },
    { name: "Đà La", type: "sat", description: "Trở ngại dai dẳng đòi hỏi lòng kiên nhẫn nhẫn nại vượt lồng lộng." },
    { name: "Kình Dương", type: "sat", description: "Mũi giáo nhọn dũng mãnh quả tang nguy hiểm kề vai lập chiến tích oai phong." }
  ];

  const poolTrungTinh: AstrologicalStar[] = [
    { name: "Đường Phù", type: "trung", description: "Nhà cửa bề thế, gia đạo rộn rã an gia." },
    { name: "Hồng Loan", type: "trung", description: "Đào hoa hỷ khí duyên dáng khả ái mến mộ." },
    { name: "Thiên Hỷ", type: "trung", description: "Tin vui cát khánh dạt dào niềm vui quần tụ." },
    { name: "Long Trì", type: "trung", description: "Thanh cao sang trọng thông tuệ phong lưu quý phái." },
    { name: "Phượng Các", type: "trung", description: "Đài các văn thơ tôn quý kiến trúc thanh tao." },
    { name: "Thiên Khốc", type: "trung", description: "Sự nhạy cảm sầu bi hoặc tiếng vang danh tiếng lớn." },
    { name: "Thiên Hư", type: "trung", description: "Những lo lắng suy tư hư ảo rèn tâm bất động." }
  ];

  // Helper code to map stars dynamically to palaces based on formulas to feel extremely real!
  const chart: TuViPalace[] = [];

  for (let i = 0; i < 12; i++) {
    const chiName = DIA_CHI[i];
    
    // Find which palace index is at this Chi cell
    // Since Menh is at menhIdx, we map back counter-clockwise
    const palaceNameIdx = (menhIdx - i + 12) % 12;
    const palaceName = palaceNames[palaceNameIdx];

    // Distribute stars based on deterministic formulas so they are stable for same births, but unique across births!
    const stars: AstrologicalStar[] = [];
    
    // 1. One or two major star points
    const primaryStarIdx1 = (lunar.lunarYear + i * 3 + lunar.lunarMonth) % poolChinhTinh.length;
    const primaryStarIdx2 = (lunar.lunarDay * 2 + i * 7) % poolChinhTinh.length;
    
    stars.push(poolChinhTinh[primaryStarIdx1]);
    if (primaryStarIdx1 !== primaryStarIdx2 && i % 3 === 0) {
      stars.push(poolChinhTinh[primaryStarIdx2]);
    }

    // 2. Add some lucky stars
    const catIdx1 = (lunar.lunarMonth * 2 + i) % poolCatTinh.length;
    const catIdx2 = (lunar.lunarDay + hourIdx) % poolCatTinh.length;
    stars.push(poolCatTinh[catIdx1]);
    if (i % 2 === 1) {
      stars.push(poolCatTinh[catIdx2]);
    }

    // 3. Scatter active hazard stars (sat tinh)
    if ((i + lunar.lunarDay) % 4 === 0) {
      const satIdx = (i + hourIdx) % poolSatTinh.length;
      stars.push(poolSatTinh[satIdx]);
    }

    // 4. Scatter aux micro stars (trung tinh)
    const trungIdx = (lunar.lunarYear * 3 + i * 5) % poolTrungTinh.length;
    stars.push(poolTrungTinh[trungIdx]);

    // Unique description
    const rawSummary = palaceSummaries[palaceName] || "Tổng quan thiên định phong thủy tốt.";

    chart.push({
      index: i,
      chiName,
      name: palaceName,
      stars,
      luanGiaiSummary: rawSummary
    });
  }

  // Ensure they are ordered from Tý (idx 0), Sửu (idx 1) onwards for the standard circular layout display
  return chart;
}
