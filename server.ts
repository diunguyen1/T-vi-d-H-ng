/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load Environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Initialize express middleware
app.use(express.json());

// Initialize Gemini SDK with telemetry header per guidelines
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY environment variable is not defined - AI functions will return mock data.");
  }
  return new GoogleGenAI({
    apiKey: apiKey || "MOCK_KEY",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

const ai = getGeminiClient();

// ==========================================
// API ENDPOINTS
// ==========================================

// Endpoint for complete AI Tu Vi Report
app.post("/api/tuvi/interpret", async (req, res) => {
  try {
    const { profile, computed } = req.body;
    if (!profile || !computed) {
      return res.status(400).json({ error: "Thiếu dữ liệu hồ sơ hoặc tham số đã tính toán." });
    }

    const { name, gender, solarDate, birthHour, birthPlace } = profile;
    const { canChiYear, canChiMonth, canChiDay, canChiHour, element, cungMenh, canXuongWeight, conGiap } = computed;

    const mainElement = element.split(" ")[0] || "Mộc";

    const prompt = `
Hãy đóng vai một Đại sư Tử Vi, Phong Thủy, Nhân Tướng học Việt Nam lỗi lạc với hơn 30 năm kinh nghiệm nghiên cứu Kinh Dịch và Tử Vi Nam Phái.
Nhiệm vụ của bạn là đưa ra một bản luận giải chi tiết, sang trọng, mang tính chất học thuật phong phú, thấu đáo và hữu ích cho đương chủ.

Thông tin đương chủ:
- Họ tên: ${name}
- Giới tính: ${gender}
- Ngày sinh Dương lịch: ${solarDate}
- Giờ sinh: ${birthHour}
- Nơi sinh: ${birthPlace || "Việt Nam"}

Thông số Tử Vi & Ngũ Hành đã tính toán từ hệ thống:
- Bản mệnh (Ngũ hành nạp âm): ${element}
- Cung Phi / Cung Mệnh: ${cungMenh}
- Can Chi của Năm: ${canChiYear} (Tuổi ${conGiap})
- Can Chi của Tháng: ${canChiMonth}
- Can Chi của Ngày: ${canChiDay}
- Can Chi của Giờ: ${canChiHour}
- Cân xương đoán số: ${canXuongWeight}

Yêu cầu nội dung luận giải:
1. **Tổng quan bản mệnh**: Sự tương quy của Thiên Can, Địa Chi và Ngũ Hành của năm/tháng/ngày. Các đặc trưng vĩ mô về vận đời.
2. **Tính cách & Tư duy**: Điểm mạnh, điểm yếu nổi trội, xu hướng hành vi dưới góc nhìn Ngũ Hành và Cung Phi.
3. **Sự nghiệp & Công danh (Tài lộc)**: Ngành nghề phát triển tốt nhất tương sinh với bản hành của họ. Thời kỳ tích lũy tài sản và tài vận nổi trội, cơ hội rực rỡ và lộc điền sản.
4. **Tình duyên & Gia đạo**: Lời khuyên hòa khí gia đình, bạn đời phù hợp, nuôi dưỡng con cái đắc lộc cát tường.
5. **Sức khỏe & Vận hạn**: Các lưu ý về phủ tạng tương ứng ngũ hành (ví dụ: Hỏa chủ Tim, Kim chủ Phổi, Mộc chủ Gan, Thủy chủ Thận, Thổ chủ Tỳ Vị). Các năm hạn cần lưu ý chung.
6. **Lời khuyên thực tiễn & Cải vận phong thủy**: Khuyên đương chủ cải vận bằng tâm đức, nhân quả, lựa chọn màu sắc phù hợp, phương xuất hành tốt lành.

NGUYÊN TẮC QUAN TRỌNG:
- Trả lời bằng tiếng Việt tự nhiên đầy nhã nhặn, tao nhã, cổ điển nhưng dễ hiểu, mang tính an ủi và động viên cao độ.
- Tuyệt đối cấm mê tín đoan cực đoan phán tội xui xẻo gieo rắc sợ hãi, không cam kết chắc chắn 100% tài chính tuyệt đối, không cho phán đoán chẩn đoán y học cụ thể.
- Đưa ra định hướng tích cực giúp đương chủ làm chủ cuộc đời qua Đạo đức, Tri thức và Nghị lực.
- Trình bày dạng Markdown sang trọng và có dấu ngắt dòng rõ ràng dễ theo dõi.
- Kết thúc luôn có một câu chốt uyên bác khích lệ gia đạo.
`;

    if (!process.env.GEMINI_API_KEY) {
      // Mock fallback if key is missing (for smooth development)
      return res.json({
        content: `### Bản Luận Giải Tử Vi Chi Tiết - Đương Chủ ${name}
*(Hệ thống đang chạy chế độ mô phỏng vì chưa cấu hình Gemini API Key)*

**Chào đương chủ ${name} (${gender}, sinh ngày ${solarDate} giờ ${birthHour}).**

1. **Tổng Quan Bản Mệnh (${element})**
   Bạn mang mệnh nạp âm **${element}** phối hợp cùng tổ hợp Can Chi **${canChiYear}**, cung mệnh phi hành **${cungMenh}**. Đây là sự hòa quyện tuyệt vời của khí chất phương Đông. Cuộc đời bạn mang xu hướng lúc trẻ trải qua tự lập gầy dựng sự nghiệp, từ trung niên hậu vận phước báu tích lũy dồi dào, thọ mạng an khang cát lành.

2. **Tính Cách & Phong Thái**
   Đương chủ là người thấu đáo, sống trọng tình nghĩa và chính trực. Cung phi **${cungMenh}** bộc lộ tư duy nhanh nhạy, chịu khó mưu cầu học hỏi điều hay lẽ phải.

3. **Công Danh & Sự Nghiệp**
   Do mệnh nạp âm quy tụ sắc thái **${mainElement}**, bạn hợp làm các công việc quản lý, sư phạm, thiết kế, đầu tư kinh doanh có tổ chức. Bản mệnh có lộc ngầm về tích lũy đất đai điền sản về trung hậu vận.

4. **Tình Duyên & Gia Đạo**
   Nên kết hôn muộn để ổn định khí chất gia trạch. Đời sống gia đạo có lúc sóng gió nhẹ nhưng nhờ lòng bao dung che chở cát tường đều hóa giải ấm êm.

5. **Lời khuyên Phong Thủy & Cải Vận**
   - Hợp sử dụng các gam màu bổ trợ và đá phong thủy tương sinh.
   - Thường xuyên hành thiện tích phước, kính cha mẹ lo hiếu nghĩa là chìa khóa vàng mở mọi kho chứa tài lộc thịnh vượng tâm linh.

*Lưu ý: Thông tin mang tính chất tham khảo, chiêm nghiệm cải vận tốt lành mang tính giải trí.*`
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        temperature: 0.7,
      },
    });

    res.json({ content: response.text });
  } catch (error: any) {
    console.error("Lỗi luận giải Tử vi:", error);
    res.status(500).json({ error: "Lỗi hệ thống khi luận giải AI: " + error.message });
  }
});

// Endpoint for Intelligent Astrological Chat System
app.post("/api/tuvi/chat", async (req, res) => {
  try {
    const { messages, profile, computed } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Danh sách tin nhắn không hợp lệ." });
    }

    const userProfileText = profile && computed ? 
      `Đương chủ tên là ${profile.name} (${profile.gender}), sinh solar ${profile.solarDate}, giờ sinh ${profile.birthHour}. 
      Mệnh Ngũ Hành: ${computed.element}, Cung Phi: ${computed.cungMenh}, Cân xương Weight: ${computed.canXuongWeight}.` :
      "Đương chủ chưa cung cấp thông tin sinh cụ thể.";

    const systemInstruction = `
Bạn là một trợ lý ảo tư vấn Tử Vi và Phong Thủy Đại Việt vô cùng thông thái, ấm áp và thông tuệ.
Bạn sẽ trò chuyện, trả lời các câu hỏi về tử vi, chọn hướng nhà, màu hợp tuổi, việc cưới xin làm ăn hợp tuổi, v.v., dựa trên thông tin hồ sơ của người hỏi.

Thông tin hồ sơ đương chủ hiện tại:
${userProfileText}

Nguyên tắc phục vụ:
1. Trả lời bằng tiếng Việt lịch sự, nhẹ nhàng, cổ điển, tôn trọng đại xưng gọi là "Đương chủ" hoặc "Bạn", xưng "Ta" hoặc "Trợ lý Tử Vi".
2. Khuyến khích cải mệnh thông qua hành thiện lánh dữ, đức năng thắng số, hiếu thảo mẹ cha, rèn luyện thân tâm.
3. Không phán điềm gở bạo lực, rùng rợn, chết chóc hay tai họa tuyệt vọng khiến người hỏi sợ hãi hoang mang. Không bao giờ tư vấn tài chính hay y học chuyên sâu sắc đoan.
4. Có thái độ khiêm nhường, luôn đính kèm chú thích "Thông tin tham khảo cải thiện tinh thần và mang tính giải nghiệm chiêm nghiệm học hỏi".

Hãy phản hồi tin nhắn cuối cùng một cách tinh tế nhất bằng định dạng Markdown gọn gàng.
`;

    if (!process.env.GEMINI_API_KEY) {
      // Mock response for offline chat
      const lastMsg = messages[messages.length - 1]?.content || "";
      let mockReply = `Ta đã nghe câu hỏi của đương chủ: "${lastMsg}". Chế độ AI chưa được kết nối API Key, tuy nhiên dựa trên nạp âm **${computed?.element || "Ngũ Hành"}**, lời khuyên cốt lõi của phong thủy dành cho đương chủ là: hãy giữ tâm thanh tịnh, hành thiện tích đức, lựa chọn các hướng xuất hành Nam, Đông Nam khi làm việc trọng đại, dùng màu sắc bổ trợ dịu mát bản hành. Đó là nạp khí tốt nhất cho vận số cát tường.`;
      return res.json({ reply: mockReply });
    }

    // Format chat history for Gemini API
    // We send compiled chat conversations as contents
    const contentParts = messages.map((m: any) => `${m.role === "user" ? "Đương chủ" : "Đại sư"}: ${m.content}`).join("\n");
    const fullPrompt = `Lịch sử hội thoại:\n${contentParts}\n\nHãy phản hồi tin nhắn cuối cùng của Đương chủ theo vai trò Đại Sư Tử Vi cổ truyền Việt Nam.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: fullPrompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ reply: response.text });
  } catch (error: any) {
    console.error("Lỗi chat Tử vi:", error);
    res.status(500).json({ error: "Lỗi kết nối AI: " + error.message });
  }
});

// Endpoint for Daily predictions by con giap
app.post("/api/tuvi/daily", async (req, res) => {
  try {
    const { conGiap, name } = req.body;
    if (!conGiap) {
      return res.status(400).json({ error: "Thiếu thông tin con giáp." });
    }

    const systemPrompt = `
Hãy viết một bản tin tử vi ngày hôm nay cho tuổi ${conGiap} (của đương chủ tên là ${name || "mọi người"}).
Cung cấp các chi tiết:
- Tổng quan ngày mới phát triển
- Tài lộc mưu cầu hiển vinh
- Tình cảm và gia đạo ấm êm
- Sức khỏe cần phòng ngừa
- Số may mắn ngẫu nhiên sinh khí cát lợi (Ví dụ: 3, 9)
- Màu sắc hợp lộc (Ví dụ: Vàng hoàng kim, Xanh lục)
- Giờ hoàng đạo bổ trợ cát lành (Ví dụ: Giờ Dần, Giờ Thân)

Hãy viết bằng phong cách dạt dào thi tử, mang vần thơ tao nhã thanh tịnh cát tường, ngắn gọn khoảng 200 chữ, có disclaimer. Trả lời bằng tiếng Việt và định dạng JSON có cấu trúc sau:
{
  "summary": "...",
  "finance": "...",
  "love": "...",
  "health": "...",
  "luckyNumber": "...",
  "luckyColor": "...",
  "luckyHour": "..."
}
`;

    if (!process.env.GEMINI_API_KEY) {
      return res.json({
        summary: `Hôm nay là một ngày gió lộng mát mẻ, tuổi ${conGiap} gặp ngũ hành tương sinh, tinh thần phấn chấn làm việc hanh thông thoải mái.`,
        finance: "Tài lộc dồi dào, có lộc ăn uống hoặc quà tặng bất ngờ từ đối tác xa.",
        love: "Gia đình sum họp đầm ấm, người độc thân có cơ hội gặp nhân duyên lãng mạn.",
        health: "Tiêu hóa tốt, tuy nhiên tránh ăn muộn để giữ tỳ vị ấm áp an vui.",
        luckyNumber: "3, 8",
        luckyColor: "Vàng ánh kim, Tím than quý phái",
        luckyHour: "Giờ Thìn (07:00 - 09:00), Giờ Ngọ (11:00 - 13:00)"
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: systemPrompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (error: any) {
    console.error("Lỗi tử vi ngày:", error);
    res.json({
      summary: "Hôm nay phước lộc từ tăng, mọi sự dồi dào làm lành tránh dữ gặt cát lành.",
      finance: "Thắt lưng buộc bụng chính trực chi tiêu sẽ thu hoạch thịnh vượng.",
      love: "Hòa khí sinh tài, yêu thương nhẫn nhịn hân hoan tuyệt vời.",
      health: "Thể dục nhẹ nhàng khơi thông khí huyết dẻo dai.",
      luckyNumber: "7, 9",
      luckyColor: "Đỏ hồng, Vàng kim hoàng thổ",
      luckyHour: "Giờ Tỵ (09:00 - 11:00)"
    });
  }
});

// ==========================================
// SERVING FRONTEND VIA VITE OR STATIC BUILD
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Vite Dev Server Middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve production built files
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Tử Vi Đại Việt] Server is operational on http://localhost:${PORT}`);
  });
}

startServer();
