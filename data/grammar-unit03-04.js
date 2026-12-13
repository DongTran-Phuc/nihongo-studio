window.GRAMMAR_UNITS = window.GRAMMAR_UNITS || [];
window.GRAMMAR_UNITS.push(
  {
    unit: 3,
    title: "Unit 03",
    subtitle: "Mẫu #16–#28 · Phạm vi, nguyên nhân & đối chiếu",
    items: [
      {
        id: "g-16",
        num: 16,
        pattern: "〜から〜にかけて",
        meaning: "Từ ~ đến ~ (khoảng thời gian hoặc phạm vi không gian ước chừng)",
        meaningJp: "だいたいの範囲",
        formation: "名詞（から）＋名詞（にかけて）",
        examples: [
          {
            jp: "このあたりでは、4月から5月にかけていろいろな花が咲く。",
            vi: "Ở quanh khu vực này, từ khoảng tháng 4 đến tháng 5 có nhiều loài hoa nở."
          },
          {
            jp: "台風の影響で、昨夜からけさにかけて、激しい雨が降り続いた。",
            vi: "Do ảnh hưởng của bão, từ tối qua đến sáng nay mưa lớn đã rơi liên tục."
          },
          {
            jp: "この植物は九州北部から中部にかけて見られる。",
            vi: "Loài thực vật này được thấy từ phía bắc Kyushu đến vùng Chubu."
          }
        ],
        notes: "Chỉ phạm vi ước lượng về thời gian hoặc địa điểm (mốc đầu và cuối không rạch ròi như 〜から〜まで). Thường đi với động từ mang tính liên tục hoặc xảy ra trên diện rộng."
      },
      {
        id: "g-17",
        num: 17,
        pattern: "〜だらけ",
        meaning: "Toàn là ~, đầy rẫy ~ (mang sắc thái tiêu cực)",
        meaningJp: "（－）のものがたくさんある状態",
        formation: "名詞＋だらけ",
        examples: [
          {
            jp: "数学の答案は間違いだらけだった。",
            vi: "Bài kiểm tra toán toàn là lỗi sai."
          },
          {
            jp: "苦労した祖父の手は固くてしわだらけだ。",
            vi: "Đôi bàn tay vất vả của ông tôi thô cứng và đầy nếp nhăn."
          },
          {
            jp: "父の部屋は本だらけで足の踏み場もない。",
            vi: "Phòng của bố toàn là sách đến nỗi không có chỗ đặt chân."
          }
        ],
        notes: "Gắn trực tiếp sau danh từ để miêu tả trạng thái có rất nhiều thứ không tốt, bẩn thỉu hoặc gây khó chịu (bụi, bùn, lỗi sai, nếp nhăn...)."
      },
      {
        id: "g-18",
        num: 18,
        pattern: "〜おかげ",
        meaning: "Nhờ vào ~, nhờ có ~ (kết quả tốt; đôi khi dùng mỉa mai cho kết quả xấu)",
        meaningJp: "〜が原因で→（＋）の結果（（－）の結果のときに使うこともある）",
        formation: "【名詞・動詞・イ形容詞・ナ形容詞】の名詞修飾形＋おかげ（で／だ）",
        examples: [
          {
            jp: "仕事が早く済んだのは、友だちが手伝ってくれたおかげだ。",
            vi: "Công việc xong sớm là nhờ bạn bè đã giúp đỡ tôi."
          },
          {
            jp: "医療技術の進歩のおかげで平均寿命が伸びた。",
            vi: "Nhờ sự tiến bộ của kỹ thuật y học mà tuổi thọ trung bình đã tăng lên."
          },
          {
            jp: "彼の言うことを信じたおかげでひどい目にあった。",
            vi: "Cũng nhờ tin lời anh ta mà tôi đã gặp chuyện tồi tệ."
          }
        ],
        notes: "Diễn tả nguyên nhân mang lại kết quả tích cực và bày tỏ lòng biết ơn. Khi dùng với kết quả xấu sẽ mang sắc thái châm biếm. Cụm cố định: おかげさまで (Nhờ trời / Nhờ ơn anh chị)."
      },
      {
        id: "g-19",
        num: 19,
        pattern: "〜せい／〜せいか",
        meaning: "Tại vì ~, do ~ (kết quả xấu, đổ lỗi) / Có lẽ tại vì ~",
        meaningJp: "〜が原因で→（－）の結果、非難／はっきり言えないが、〜が原因かもしれない",
        formation: "【名詞・動詞・イ形容詞・ナ形容詞】の名詞修飾形＋せい（で／だ／にする）／せいか",
        examples: [
          {
            jp: "あの人のせいでみんなが迷惑している。",
            vi: "Tại vì người đó mà mọi người đều bị làm phiền."
          },
          {
            jp: "大気汚染が悪化したのは、政府が何の対策も立てなかったせいだ。",
            vi: "Ô nhiễm không khí trở nên trầm trọng hơn là tại chính phủ đã không đề ra biện pháp nào."
          },
          {
            jp: "年のせいか、このごろ物忘れがひどい。",
            vi: "Có lẽ do tuổi tác mà dạo này tôi hay quên quá."
          }
        ],
        notes: "〜せい nêu nguyên nhân của kết quả tiêu cực hoặc trách móc (〜のせいにする: đổ lỗi cho ~). 〜せいか dùng khi suy đoán nguyên nhân không chắc chắn, sắc thái nhẹ hơn."
      },
      {
        id: "g-20",
        num: 20,
        pattern: "〜とおり（に）／どおり（に）",
        meaning: "Theo đúng như ~, giống như ~",
        meaningJp: "それと同様に",
        formation: "動詞の【辞書形・タ形】（とおり）／名詞（どおり／のとおり）",
        examples: [
          {
            jp: "学生たちは、先生が黒板に書いたとおりにノートに写した。",
            vi: "Các học sinh đã chép vào vở đúng theo những gì thầy giáo viết trên bảng đen."
          },
          {
            jp: "外国語だと、なかなか思ったとおりに話すことができない。",
            vi: "Nếu là ngoại ngữ thì khó mà nói được đúng như những gì mình nghĩ."
          },
          {
            jp: "勉強がなかなか予定どおりに進まない。",
            vi: "Việc học mãi mà không tiến triển đúng theo dự định."
          }
        ],
        notes: "Nối trực tiếp sau danh từ đọc biến âm thành どおり (想像・予想・計画・指示・命令・希望・望み＋どおり), còn sau Nの thì giữ nguyên のとおり (ご覧・ご存じ・御承知・お聞き＋のとおり, 例のとおり)."
      },
      {
        id: "g-21",
        num: 21,
        pattern: "〜について／つき",
        meaning: "Về ~ (nói, viết, tìm hiểu, suy nghĩ về một chủ đề)",
        meaningJp: "〜のことを話す／書く／調べる　等",
        formation: "名詞＋について／につき",
        examples: [
          {
            jp: "私は大学で日本の歴史について勉強したい。",
            vi: "Tôi muốn học về lịch sử Nhật Bản ở trường đại học."
          },
          {
            jp: "両親と卒業後の進路について話し合った。",
            vi: "Tôi đã bàn bạc với bố mẹ về hướng đi sau khi tốt nghiệp."
          },
          {
            jp: "「新しい事業計画につき、これからご説明いたします」",
            vi: "Về kế hoạch kinh doanh mới, sau đây tôi xin phép được giải thích."
          }
        ],
        notes: "Dùng để nêu đối tượng, chủ đề của hành động nói, viết, tìm hiểu, suy nghĩ. Bổ nghĩa danh từ dùng 〜についての＋名詞. 〜につき là dạng trang trọng hơn, dùng trong phát biểu hoặc văn bản."
      },
      {
        id: "g-22",
        num: 22,
        pattern: "〜に関し（て）",
        meaning: "Liên quan đến ~, về ~",
        meaningJp: "〜について、〜に関係のある",
        formation: "名詞＋に関し／に関して／に関しては／に関する＋名詞",
        examples: [
          {
            jp: "「申し込み手続きに関してお伺いしたいのですが」",
            vi: "Tôi muốn hỏi thăm về thủ tục đăng ký ạ."
          },
          {
            jp: "パソコンで環境問題に関する記事を検索した。",
            vi: "Tôi đã tìm kiếm các bài báo liên quan đến vấn đề môi trường trên máy tính."
          },
          {
            jp: "「その件に関しましては、後ほどご説明いたします」",
            vi: "Liên quan đến vấn đề đó, lát nữa tôi sẽ giải thích sau."
          }
        ],
        notes: "Nghĩa tương tự 〜について nhưng trang trọng hơn và bao hàm cả những việc có liên quan đến chủ đề đó. Bổ nghĩa danh từ dùng 〜に関する＋名詞."
      },
      {
        id: "g-23",
        num: 23,
        pattern: "〜に比べ（て）",
        meaning: "So với ~",
        meaningJp: "比較して述べる",
        formation: "名詞＋に比べ／に比べて",
        examples: [
          {
            jp: "昼間に比べて深夜は電気料金が安い。",
            vi: "So với ban ngày thì ban đêm giá điện rẻ hơn."
          },
          {
            jp: "今年は例年に比べ、寒さが厳しいそうだ。",
            vi: "Nghe nói năm nay lạnh khắc nghiệt hơn so với mọi năm."
          },
          {
            jp: "「私は話すのに比べて書く力が弱いんです」",
            vi: "So với khả năng nói thì khả năng viết của tôi yếu hơn."
          }
        ],
        notes: "Dùng để so sánh giữa hai đối tượng. Khi đứng sau động từ hoặc tính từ thì cần danh từ hóa bằng の (ví dụ: 話すのに比べて)."
      },
      {
        id: "g-24",
        num: 24,
        pattern: "〜に加え（て）",
        meaning: "Thêm vào đó, không chỉ ~ mà còn ~",
        meaningJp: "その上に",
        formation: "名詞＋に加え／に加えて",
        examples: [
          {
            jp: "今週はいつものテストに加えてレポート提出もあり、とても忙しい。",
            vi: "Tuần này ngoài bài kiểm tra thường lệ còn có cả việc nộp báo cáo nên rất bận rộn."
          },
          {
            jp: "日本経済は原油の値上がりに加え、急激な円高で低迷している。",
            vi: "Kinh tế Nhật Bản bên cạnh việc giá dầu thô tăng lại thêm đồng yên tăng giá đột ngột nên đang trì trệ."
          },
          {
            jp: "3月に電車賃が値上がりしたが、それに加え、4月からはバス代が値上がりするそうだ。",
            vi: "Tháng 3 tiền tàu điện đã tăng giá, thêm vào đó nghe nói từ tháng 4 tiền xe buýt cũng sẽ tăng."
          }
        ],
        notes: "Diễn tả sự bổ sung thêm yếu tố hoặc tình huống cùng chiều lên trên điều đã nêu. Với mệnh đề động từ/tính từ thì danh từ hóa bằng こと (少ないことに加え)."
      },
      {
        id: "g-25",
        num: 25,
        pattern: "〜に対し（て）",
        meaning: "Trái lại, ngược lại, đối lập với ~",
        meaningJp: "Aは〜だが、Bは…だ",
        formation: "名詞（普通形＋の）＋に対し／に対して",
        examples: [
          {
            jp: "あの二人はふたごなのに、兄はおとなしいのに対して、弟はよくしゃべる。",
            vi: "Hai người đó tuy là sinh đôi nhưng trong khi người anh trầm tính thì người em lại rất hay nói."
          },
          {
            jp: "近所のスーパーは夜11時閉店なのに対し、コンビニは24時間営業だ。",
            vi: "Siêu thị gần nhà đóng cửa lúc 11 giờ đêm, trái lại cửa hàng tiện lợi mở cửa 24 giờ."
          },
          {
            jp: "一般に、日本の若者は洋食を好む。それに対して、中高年は和食を好む。",
            vi: "Nhìn chung giới trẻ Nhật Bản thích đồ ăn Âu. Ngược lại, người trung cao niên lại thích đồ ăn Nhật."
          }
        ],
        notes: "Dùng để đối chiếu hai mặt trái ngược nhau. Trước に対して, danh từ và tính từ đuôi な thêm なの, động từ và tính từ đuôi い thêm の. Phân biệt với #34 〜に対し（て） (hướng tới/đối với)."
      },
      {
        id: "g-26",
        num: 26,
        pattern: "〜たびに",
        meaning: "Mỗi lần ~, cứ hễ ~ là lại ~",
        meaningJp: "そのときにはいつも",
        formation: "名詞＋の／動詞の辞書形＋たびに",
        examples: [
          {
            jp: "バーゲンセールのたびに、ついいらないものも買ってしまう。",
            vi: "Cứ mỗi lần giảm giá là tôi lại lỡ mua cả những thứ không cần thiết."
          },
          {
            jp: "父は旅行のたびに、その土地の名産品をおみやげに買ってきてくれる。",
            vi: "Mỗi lần đi du lịch, bố tôi đều mua đặc sản vùng đó về làm quà cho tôi."
          },
          {
            jp: "辞書を引くたびに新しい発見がある。",
            vi: "Mỗi lần tra từ điển lại có một phát hiện mới."
          }
        ],
        notes: "Diễn tả hành động hoặc kết quả luôn lặp lại mỗi khi sự việc ở vế trước xảy ra. Không dùng cho việc chỉ xảy ra một lần hoặc sinh hoạt hằng ngày quá tự nhiên."
      },
      {
        id: "g-27",
        num: 27,
        pattern: "たとえ〜ても",
        meaning: "Cho dù ~ đi chăng nữa, giả sử có ~ thì cũng ~",
        meaningJp: "仮に〜の場合でも",
        formation: "たとえ＋【動詞・イ形容詞・ナ形容詞】のテ形＋も／名詞＋でも",
        examples: [
          {
            jp: "たとえ少々高くても、質のいいものが買いたい。",
            vi: "Cho dù có đắt một chút đi nữa thì tôi vẫn muốn mua đồ có chất lượng tốt."
          },
          {
            jp: "たとえ両親に反対されても、家を出て一人暮らしがしたい。",
            vi: "Cho dù bị bố mẹ phản đối, tôi vẫn muốn ra ở riêng."
          },
          {
            jp: "手紙は、たとえ字が下手でも手書きのほうが暖かみがある。",
            vi: "Thư từ, cho dù chữ có xấu đi chăng nữa thì viết tay vẫn có sự ấm áp hơn."
          }
        ],
        notes: "Nhấn mạnh giả định một tình huống cực đoan nhưng kết quả ở vế sau vẫn không thay đổi. Có thể lược bỏ たとえ mà chỉ dùng 〜ても／でも."
      },
      {
        id: "g-28",
        num: 28,
        pattern: "〜って",
        meaning: "Nghe nói rằng ~, bảo là ~ (truyền đạt lại trong văn nói)",
        meaningJp: "伝聞（話し言葉）",
        formation: "【名詞・動詞・イ形容詞・ナ形容詞】の普通体＋って",
        examples: [
          {
            jp: "「お母さん、お父さん、きょうは遅くなるって」",
            vi: "Mẹ ơi, bố bảo hôm nay bố về muộn đấy."
          },
          {
            jp: "「学校で習ったんだけど、このあたりは昔、海だったんだって」",
            vi: "Mình được học ở trường rồi, nghe nói quanh đây ngày xưa từng là biển đấy."
          },
          {
            jp: "「天気予報、なんて言ってた？」「晴れるって。それに、暑いって」",
            vi: "Dự báo thời tiết nói sao thế? — Bảo là trời nắng đấy. Với lại nóng nữa."
          }
        ],
        notes: "Là cách nói thân mật của 〜そうだ / 〜と言っていた dùng trong hội thoại hằng ngày để truyền đạt thông tin nghe được. Khi dùng làm câu hỏi xác nhận thì lên giọng ở cuối (行くって？)."
      }
    ]
  },
  {
    unit: 4,
    title: "Unit 04",
    subtitle: "Mẫu #29–#38 · Mức độ, đối tượng & căn cứ",
    items: [
      {
        id: "g-29",
        num: 29,
        pattern: "〜くらい／ぐらい",
        meaning: "Khoảng ~ / Đến mức ~ / Ít nhất cỡ ~ (coi nhẹ mức độ)",
        meaningJp: "①だいたい、約　②程度の説明　③程度の低さを表す（軽視）",
        formation: "名詞／【動詞・イ形容詞・ナ形容詞】の名詞修飾形＋くらい／ぐらい",
        examples: [
          {
            jp: "ここから駅まで10分ぐらいだ。",
            vi: "Từ đây đến nhà ga mất khoảng 10 phút."
          },
          {
            jp: "もう動けないくらい疲れた。",
            vi: "Tôi mệt đến mức không thể cử động được nữa."
          },
          {
            jp: "かぜくらいで仕事を休めない。",
            vi: "Chỉ vì cảm cúm vặt thôi thì không thể nghỉ làm được."
          }
        ],
        notes: "Có 3 nghĩa: ① Số lượng ước chừng; ② Mức độ (đến mức...); ③ Coi nhẹ mức độ thấp (chỉ cỡ..., ít ra cũng...). Ở nghĩa ②③ khi nhấn mạnh có thể dùng くらい／ぐらい."
      },
      {
        id: "g-30",
        num: 30,
        pattern: "〜くらいなら／ぐらいなら",
        meaning: "Nếu phải ~ thì thà ~ còn hơn",
        meaningJp: "〜より〜のほうがまだ良い、ましだ",
        formation: "動詞の辞書形＋くらいなら／ぐらいなら",
        examples: [
          {
            jp: "途中でやめるくらいなら、初めからやらないほうがいい。",
            vi: "Nếu phải bỏ dở giữa chừng thì thà đừng làm từ đầu còn hơn."
          },
          {
            jp: "お金のためにいやな仕事をするくらいなら、貧しくてもいい。",
            vi: "Nếu phải làm công việc mình ghét vì tiền thì thà nghèo còn hơn."
          },
          {
            jp: "あいつに謝るくらいなら、死んだほうがましだ。",
            vi: "Nếu phải xin lỗi tên đó thì thà chết còn hơn."
          }
        ],
        notes: "Đưa ra hành động ở vế trước mà người nói rất chán ghét, nhấn mạnh rằng vế sau dù bất lợi hơn vẫn tốt hơn là phải làm vế trước. Thường đi với 〜ほうがいい, 〜ほうがましだ."
      },
      {
        id: "g-31",
        num: 31,
        pattern: "〜うちに",
        meaning: "Trong lúc ~ (tranh thủ trước khi thay đổi) / Trong khi đang ~ (xảy ra việc ngoài dự kiến)",
        meaningJp: "①変化が起こる前に何かをする、〜の間に　②〜している間に予想していなかったことが起こる",
        formation: "①【名詞・イ・ナ形容詞】の名詞修飾形／動詞の【ナイ形・ている】＋うちに　②動詞の【ナイ形・ている】（状態動詞は辞書形）＋うちに",
        examples: [
          {
            jp: "10代のうちに将来の目標を決めたいと思っている。",
            vi: "Tôi muốn quyết định mục tiêu tương lai khi vẫn còn ở độ tuổi thiếu niên."
          },
          {
            jp: "あしたは母の日だ。母が寝ているうちに朝ごはんを作って驚かせよう。",
            vi: "Ngày mai là Ngày của Mẹ. Tranh thủ lúc mẹ đang ngủ hãy làm bữa sáng để mẹ bất ngờ nhé."
          },
          {
            jp: "テレビを見ているうちに寝てしまい、試験勉強ができなかった。",
            vi: "Trong lúc đang xem tivi tôi lỡ ngủ thiếp đi mất nên không ôn thi được."
          }
        ],
        notes: "Nghĩa ①: tranh thủ làm gì trước khi trạng thái thay đổi (có chủ ý). Nghĩa ②: trong quá trình đang làm/chưa làm gì thì tự nhiên có biến đổi ngoài dự kiến xảy ra."
      },
      {
        id: "g-32",
        num: 32,
        pattern: "〜を中心に／として／にして",
        meaning: "Lấy ~ làm trung tâm, xoay quanh ~",
        meaningJp: "〜を中心にして",
        formation: "名詞＋を中心に（して）／として／とする＋名詞",
        examples: [
          {
            jp: "駅前を中心に再開発が進められ、新しいビルが次々と建てられている。",
            vi: "Việc tái phát triển được tiến hành lấy khu vực trước ga làm trung tâm, các tòa nhà mới lần lượt được xây dựng."
          },
          {
            jp: "A社を中心にしてABC3社の合併計画が進められている。",
            vi: "Kế hoạch sáp nhập 3 công ty A, B, C đang được xúc tiến với công ty A làm trung tâm."
          },
          {
            jp: "この地域では大学生を中心とする若者たちが集まり、ボランティア活動をしている。",
            vi: "Ở khu vực này, những người trẻ tuổi mà nòng cốt là sinh viên đại học tập hợp lại và hoạt động tình nguyện."
          }
        ],
        notes: "Chỉ đối tượng đóng vai trò trọng tâm, nòng cốt về không gian, tổ chức hoặc thành phần tham gia. Khi bổ nghĩa cho danh từ dùng 〜を中心とする＋名詞."
      },
      {
        id: "g-33",
        num: 33,
        pattern: "〜をはじめ",
        meaning: "Tiêu biểu là ~, đứng đầu là ~, kể đến đầu tiên là ~",
        meaningJp: "〜を代表として",
        formation: "名詞＋をはじめ（として）／をはじめとする＋名詞",
        examples: [
          {
            jp: "最近の携帯電話にはカメラをはじめとして、いろいろな機能がついている。",
            vi: "Điện thoại di động gần đây được trang bị nhiều chức năng đa dạng, tiêu biểu như máy ảnh."
          },
          {
            jp: "新宿には都庁をはじめ、多くの高層ビルが立ち並んでいる。",
            vi: "Ở Shinjuku có nhiều tòa nhà cao tầng san sát nhau, tiêu biểu là Tòa thị chính Tokyo."
          },
          {
            jp: "サミットにはアメリカをはじめとする各国の首脳が集まる。",
            vi: "Tại hội nghị thượng đỉnh, lãnh đạo các nước với đại diện tiêu biểu là Mỹ sẽ tập trung lại."
          }
        ],
        notes: "Nêu một đại diện tiêu biểu nhất trước rồi mở rộng ra các đối tượng cùng loại ở phía sau. Bổ nghĩa danh từ dùng 〜をはじめとする＋名詞."
      },
      {
        id: "g-34",
        num: 34,
        pattern: "〜に対し（て）",
        meaning: "Đối với ~, hướng tới ~",
        meaningJp: "〜に向かって",
        formation: "名詞＋に対し／に対して／に対しても／に対する＋名詞",
        examples: [
          {
            jp: "目上の人に対しては敬語を使わなければならない。",
            vi: "Đối với người bề trên thì phải sử dụng kính ngữ."
          },
          {
            jp: "先生は学生のどんな質問に対しても、ていねいに答えてくれる。",
            vi: "Thầy giáo luôn trả lời tận tình đối với mọi câu hỏi của sinh viên."
          },
          {
            jp: "長引く不況で、国民の政府に対する不満が高まっている。",
            vi: "Do suy thoái kéo dài, sự bất mãn của người dân đối với chính phủ đang tăng cao."
          }
        ],
        notes: "Chỉ đối tượng mà hành động, thái độ hoặc tình cảm hướng tới. Bổ nghĩa danh từ dùng 〜に対する＋名詞. Phân biệt với #25 〜に対し（て） mang nghĩa đối lập."
      },
      {
        id: "g-35",
        num: 35,
        pattern: "〜において",
        meaning: "Tại ~, trong ~, ở ~ (địa điểm, thời điểm, lĩnh vực)",
        meaningJp: "場所、時、分野などを表す",
        formation: "名詞＋において／においては／におきまして／における＋名詞",
        examples: [
          {
            jp: "近代工業はヨーロッパにおいて誕生した。",
            vi: "Công nghiệp hiện đại đã ra đời tại châu Âu."
          },
          {
            jp: "災害時においては、冷静になることが何よりも大切だ。",
            vi: "Trong lúc xảy ra thiên tai, việc giữ bình tĩnh quan trọng hơn bất cứ điều gì."
          },
          {
            jp: "明治時代における学校教育について研究したい。",
            vi: "Tôi muốn nghiên cứu về giáo dục học đường trong thời đại Minh Trị."
          }
        ],
        notes: "Cách nói trang trọng tương đương trợ từ で, thường dùng trong văn viết, tin tức hoặc lễ nghi (dạng lịch sự: 〜におきまして). Bổ nghĩa danh từ dùng 〜における＋名詞."
      },
      {
        id: "g-36",
        num: 36,
        pattern: "〜にわたって／わたり",
        meaning: "Suốt ~, trải dài ~, trên toàn ~ (quy mô rộng lớn)",
        meaningJp: "期間、場所、範囲などの全体に及ぶ（その規模が大きい）",
        formation: "名詞＋にわたって／わたり／にわたった＋名詞／にわたる＋名詞",
        examples: [
          {
            jp: "国立競技場では2週間にわたって熱戦が繰り広げられた。",
            vi: "Tại sân vận động quốc gia, những trận đấu kịch tính đã diễn ra suốt 2 tuần liền."
          },
          {
            jp: "台風が近づき、関東地方全域にわたって暴風警報が出された。",
            vi: "Bão đang đến gần, cảnh báo gió bão đã được ban bố trên toàn bộ khu vực Kanto."
          },
          {
            jp: "その会議では、多岐にわたる問題が議論された。",
            vi: "Trong cuộc họp đó, các vấn đề trải rộng trên nhiều lĩnh vực đã được thảo luận."
          }
        ],
        notes: "Nhấn mạnh quy mô lớn trải rộng suốt khoảng thời gian, địa bàn hoặc nhiều lĩnh vực. Bổ nghĩa danh từ dùng 〜にわたる／にわたった＋名詞."
      },
      {
        id: "g-37",
        num: 37,
        pattern: "〜にとって",
        meaning: "Đối với ~ (xét từ lập trường, quan điểm của ai/cái gì)",
        meaningJp: "〜の立場から考えれば（評価、判断）",
        formation: "名詞＋にとって／にとっては／にとっても／にとっての＋名詞",
        examples: [
          {
            jp: "東京は若者にとっては刺激のある魅力的な街だ。",
            vi: "Đối với giới trẻ, Tokyo là một thành phố đầy kích thích và hấp dẫn."
          },
          {
            jp: "百万円は私にとっては大金だが、彼にとってはたいした金額ではないようだ。",
            vi: "Một triệu yên đối với tôi là số tiền lớn, nhưng đối với anh ấy dường như không phải số tiền đáng kể."
          },
          {
            jp: "私にとって日本は、自分の夢を実現するための国だ。",
            vi: "Đối với tôi, Nhật Bản là đất nước để thực hiện ước mơ của bản thân."
          }
        ],
        notes: "Đưa ra đánh giá hoặc nhận định đứng từ lập trường của danh từ đứng trước. Bổ nghĩa danh từ dùng 〜にとっての＋名詞. Phân biệt với #34 〜に対して (hướng hành động/thái độ vào đối tượng)."
      },
      {
        id: "g-38",
        num: 38,
        pattern: "〜による／より／よって／よっては",
        meaning: "Do ~ (nguyên nhân) / Bằng ~ (phương tiện) / Dựa vào ~ (căn cứ) / Tùy theo ~ / Tùy trường hợp mà ~",
        meaningJp: "①原因、理由　②手段、方法　③〜を根拠として　④〜が違えば〜も違う　⑤〈〜によっては〉〜の場合は〜のこともある",
        formation: "名詞＋による／により／によって／よっては",
        examples: [
          {
            jp: "森林の伐採により、世界各地で砂漠化現象が起こっている。",
            vi: "Do nạn chặt phá rừng, hiện tượng sa mạc hóa đang xảy ra ở khắp nơi trên thế giới."
          },
          {
            jp: "成績によってクラスを決める。",
            vi: "Phân chia lớp học dựa theo thành tích."
          },
          {
            jp: "この食べ物は刺激が強いので、人によってはおなかをこわすことがある。",
            vi: "Món ăn này có vị kích thích mạnh nên tùy người mà có thể bị đau bụng."
          }
        ],
        notes: "Gồm 5 nghĩa: ① Nguyên nhân (台風による被害); ② Phương tiện/cách thức (電話によるお問い合わせ); ③ Căn cứ (成績によって); ④ Khác nhau tùy đối tượng (国によって違う); ⑤ Trường hợp đặc biệt (〜によっては: tùy người/ngày mà có lúc...). Ngoài ra còn dùng trong câu bị động chỉ tác nhân và truyền đạt thông tin (〜によると)."
      }
    ]
  }
);
