(async () => {
  const BASE = "https://6b052ff5db01cf4636082dad.mockapi.io/api/v1";
const USD_RATE = 25835; // 1 USD ≈ 25.835 VND
const JPY_RATE = 162.23; // 1 JPY ≈ 162,23 VND
const round2 = (n) => Math.round(n * 100) / 100;

const categories = [
  { name: "Truyện anime", nameEn: "Anime & Manga", nameJa: "アニメ・マンガ" },
  { name: "Nhà & vật dụng", nameEn: "Home & Living", nameJa: "ホーム・生活用品" },
  { name: "Thể thao ngoài trời", nameEn: "Outdoor Sports", nameJa: "アウトドア・スポーツ" },
  { name: "Đồ chơi", nameEn: "Toys", nameJa: "おもちゃ" },
  { name: "Thời trang", nameEn: "Fashion", nameJa: "ファッション" },
  { name: "Thực phẩm & Đồ uống", nameEn: "Food & Drinks", nameJa: "食品・飲料" },
  { name: "Làm đẹp & Chăm sóc cá nhân", nameEn: "Beauty & Personal Care", nameJa: "美容・パーソナルケア" },
  { name: "Văn phòng", nameEn: "Office Supplies", nameJa: "オフィス用品" },
  { name: "Điện tử", nameEn: "Electronics", nameJa: "電子機器" },
];

const products = [
   { name: "Vì con gái tôi có thể đánh bại cà ma vương tập 3", 
    price: 104000, 
    category: "Truyện anime", 
    stock: 80, 

    description: "Review: Rời quê hương Tislow về lại thị trấn nhỏ Kreuz, trong chuyến hành trình ở tập 3 này, Latina và “ông bố” mạo hiểm giả ngốc nghếch lại cùng nhau viết tiếp câu chuyện đáng yêu của mình. Vẫn là thị trấn Kreuz rực rỡ với cầu vồng rực sáng nơi đường chân trời cùng các vị thần bảo hộ luôn dõi theo. Vẫn là Rita và Kenneth – những người luôn trông mong sự trở lại của Latina. Thế nhưng,  khi mà Latina tưởng rằng chỉ có sự vui vẻ và hạnh phúc đón chào mình nơi thị trấn nhỏ yên bình ấy, thì cô gái tên Helmine  đột nhiên xuất hiện làm thay đổi tất cả. Latina xinh đẹp, cô gái ấy cũng xinh đẹp. Latina thân thiết với Dale, nhưng cô gái ấy thậm chí còn hiểu rõ Dale hơn cả Latina.Và quan trọng nhất, Latina chỉ là một cô bé, còn cô gái kia là một người phụ nữ có thể sánh vai bên Dale.Giữa những suy nghĩ ngổn ngang ấy, Latina ép mình phải thay đổi, cố gắng tỏ ra người lớn hơn, trưởng thành hơn, nhưng sâu tận đáy lòng, cô bé vẫn vô cùng bất an. Dale vẫn chỉ coi cô bé là trẻ con, là cô con gái cậu đã chăm sóc từ bé. Mọi cảm xúc thầm kín của Latina tựa như vĩnh viễn chẳng thể nào chạm đến trái tim cậu. Rồi một ngày, cơ hội để Latina chứng tỏ với Dale mình đã lớn cũng đến, đó chính là: Đêm hội của Xích thần Ahmar. Lần đầu tiên trong đời, Latina được hai người bạn của mình là Chloe và Sylvia giúp đỡ trang điểm để đi chơi lễ hội. Cô nhóc vốn đã xinh đẹp, giờ đây lại càng ra dáng mỹ nhân.  Đối diện với dáng vẻ trưởng thành ấy của Latina, Dale sẽ phản ứng như thế nào? Liệu sự rung động và lời ‘tỏ tình” của cô bé có chạm được đến trái tim Dale? Bằng giọng văn ngọt ngào vốn có, CHIROLU đã lật sang một trang mới cho cuộc hành trình vô cùng đáng yêu của hai “bố con” Dale và Latina. Liệu câu chuyện tình yêu “trúc trắc” với nhân vật nam chính là “ông bố” vô cùng ngốc nghếch này sẽ về đâu? Mọi người hãy đón đọc trong tháng 3 nhé!", 

    file: "1.jpg", 
    kw: "manga",
    brand: "CHIROLU",
    warehouse: 80,
    versionType: "Phiên bản thông thường",
    versionTypeEn: "Standard edition",
    versionTypeJa: "通常版",
    origin: "Ngoài nước",
    originEn: "Imported",
    originJa: "輸入品",
    language: "Tiếng Nhật",
    languageEn: "Japanese",
    languageJa: "日本語",
    coverType: "Bìa mềm",
    coverTypeEn: "Paperback",
    coverTypeJa: "ソフトカバー",
    publisher: "CHIROLU",
    publicationYear: 2016,
    shipsFrom: "Nhật Bản",
    shipsFromEn: "Japan",
    shipsFromJa: "日本",
    nameEn: "Because My Daughter Can Defeat Even a Demon King, Vol. 3", 
    nameJa: "うちの娘なら魔王さえも倒せるかもしれない 第3巻", 
    descriptionEn: "Review: Leaving their hometown of Tislow and returning to the small town of Kreuz, Latina and her rather clueless adventurer “father” continue to write another charming chapter of their story in Volume 3. Kreuz remains as vibrant as ever, with brilliant rainbows shining on the horizon and its guardian deities always watching over the town. Rita and Kenneth are still there, eagerly awaiting Latina’s return. However, just when Latina believes that nothing but joy and happiness awaits her in this peaceful little town, a woman named Helmine suddenly appears, changing everything. Latina is beautiful, but so is Helmine. Latina is close to Dale, yet Helmine seems to understand him even better than she does. Most importantly, Latina is still a little girl, while Helmine is a grown woman who can stand by Dale’s side. Overwhelmed by these confusing thoughts, Latina pushes herself to change, trying to appear older and more mature. Yet deep down, she remains terribly insecure. Dale still sees her as a child, the little daughter he has cared for since she was young. It seems as though Latina’s hidden feelings may never reach his heart. Then, one day, an opportunity for Latina to prove to Dale that she has grown up finally arrives: the Festival Night of Ahmar, the Crimson God. For the first time in her life, Latina receives help from her two friends, Chloe and Sylvia, who do her makeup before she heads out to enjoy the festival. Already a lovely girl, Latina now looks even more like a beautiful young lady. How will Dale react when he sees this more mature side of Latina? Will her heartfelt emotions and “confession” finally reach his heart? With her signature sweet storytelling style, CHIROLU turns a new page in the charming journey of the “father and daughter,” Dale and Latina. Where will this complicated love story, featuring an incredibly clueless “father” as its male protagonist, ultimately lead? Stay tuned for its release this March!", 
    descriptionJa: "レビュー： 故郷ティスロウを離れ、小さな街クロイツへと帰ってきたラティナと、ちょっぴり鈍感な冒険者の「お父さん」。第3巻では、二人の愛らしい物語が再び紡がれていきます。地平線には鮮やかな虹が輝き、守護神たちがいつも見守っている美しい街、クロイツ。そして、ラティナの帰りを心待ちにしているリタとケニスも、以前と変わらずそこにいます。しかし、この穏やかな小さな街で待っているのは喜びと幸せだけだと思っていたラティナの前に、ヘルミネという女性が突然現れ、すべてが変わり始めます。ラティナは美しい少女ですが、ヘルミネもまた美しい女性です。ラティナはデイルと親しいものの、ヘルミネは彼女以上にデイルのことをよく理解しています。そして何より、ラティナはまだ幼い少女であるのに対し、ヘルミネはデイルの隣に並ぶことのできる大人の女性なのです。さまざまな思いが入り乱れる中、ラティナは自分を変えようとし、少しでも大人らしく、成熟した姿を見せようと努力します。しかし、心の奥底では大きな不安を抱えたままでした。デイルにとって、ラティナは今も幼い頃から大切に育ててきた娘であり、まだ子供なのです。ラティナが胸の内に秘めている想いは、いつまでも彼の心には届かないように思えました。そんなある日、ラティナが自分の成長をデイルに証明する機会がついに訪れます。それは、赤の神アフマルの祭りの夜です。ラティナは生まれて初めて、友人のクロエとシルビアに化粧をしてもらい、お祭りへと出かけます。もともと可愛らしかった彼女は、さらに美しく、魅力的な少女へと変身します。そんな大人びたラティナの姿を目にしたデイルは、いったいどのような反応を見せるのでしょうか。ラティナの胸のときめきと「告白」は、果たして彼の心に届くのでしょうか。CHIROLU先生ならではの甘く優しい筆致で、デイルとラティナという「親子」の愛らしい旅路に、新たな一ページが刻まれます。とびきり鈍感な「お父さん」を主人公とする、このもどかしい恋物語は、いったいどこへ向かうのでしょうか。3月の発売をどうぞお楽しみに！" 
    
   },

   { name: "Vì con gái tôi có thể đánh bại cà ma vương tập 9", 
    price: 120000, 
    category: "Truyện anime", 
    stock: 80, 

    description: "Review: Rời quê hương Tislow về lại thị trấn nhỏ Kreuz, trong chuyến hành trình ở tập 3 này, Latina và “ông bố” mạo hiểm giả ngốc nghếch lại cùng nhau viết tiếp câu chuyện đáng yêu của mình. Vẫn là thị trấn Kreuz rực rỡ với cầu vồng rực sáng nơi đường chân trời cùng các vị thần bảo hộ luôn dõi theo. Vẫn là Rita và Kenneth – những người luôn trông mong sự trở lại của Latina. Thế nhưng,  khi mà Latina tưởng rằng chỉ có sự vui vẻ và hạnh phúc đón chào mình nơi thị trấn nhỏ yên bình ấy, thì cô gái tên Helmine  đột nhiên xuất hiện làm thay đổi tất cả. Latina xinh đẹp, cô gái ấy cũng xinh đẹp. Latina thân thiết với Dale, nhưng cô gái ấy thậm chí còn hiểu rõ Dale hơn cả Latina.Và quan trọng nhất, Latina chỉ là một cô bé, còn cô gái kia là một người phụ nữ có thể sánh vai bên Dale.Giữa những suy nghĩ ngổn ngang ấy, Latina ép mình phải thay đổi, cố gắng tỏ ra người lớn hơn, trưởng thành hơn, nhưng sâu tận đáy lòng, cô bé vẫn vô cùng bất an. Dale vẫn chỉ coi cô bé là trẻ con, là cô con gái cậu đã chăm sóc từ bé. Mọi cảm xúc thầm kín của Latina tựa như vĩnh viễn chẳng thể nào chạm đến trái tim cậu. Rồi một ngày, cơ hội để Latina chứng tỏ với Dale mình đã lớn cũng đến, đó chính là: Đêm hội của Xích thần Ahmar. Lần đầu tiên trong đời, Latina được hai người bạn của mình là Chloe và Sylvia giúp đỡ trang điểm để đi chơi lễ hội. Cô nhóc vốn đã xinh đẹp, giờ đây lại càng ra dáng mỹ nhân.  Đối diện với dáng vẻ trưởng thành ấy của Latina, Dale sẽ phản ứng như thế nào? Liệu sự rung động và lời ‘tỏ tình” của cô bé có chạm được đến trái tim Dale? Bằng giọng văn ngọt ngào vốn có, CHIROLU đã lật sang một trang mới cho cuộc hành trình vô cùng đáng yêu của hai “bố con” Dale và Latina. Liệu câu chuyện tình yêu “trúc trắc” với nhân vật nam chính là “ông bố” vô cùng ngốc nghếch này sẽ về đâu? Mọi người hãy đón đọc trong tháng 3 nhé!", 

    file: "2.jpg", 
    kw: "manga",
    brand: "CHIROLU",
    warehouse: 80,
    versionType: "Phiên bản thông thường",
    versionTypeEn: "Standard edition",
    versionTypeJa: "通常版",
    origin: "Ngoài nước",
    originEn: "Imported",
    originJa: "輸入品",
    language: "Tiếng Nhật",
    languageEn: "Japanese",
    languageJa: "日本語",
    coverType: "Bìa mềm",
    coverTypeEn: "Paperback",
    coverTypeJa: "ソフトカバー",
    publisher: "CHIROLU",
    shipsFrom: "Nhật Bản",
    shipsFromEn: "Japan",
    shipsFromJa: "日本",
    publicationYear: 2019,
    nameEn: "Because My Daughter Can Defeat Even a Demon King, Vol. 9", 
    nameJa: "うちの娘なら魔王さえも倒せるかもしれない 第3巻", 
    descriptionEn: "Review: Leaving their hometown of Tislow and returning to the small town of Kreuz, Latina and her rather clueless adventurer “father” continue to write another charming chapter of their story in Volume 3. Kreuz remains as vibrant as ever, with brilliant rainbows shining on the horizon and its guardian deities always watching over the town. Rita and Kenneth are still there, eagerly awaiting Latina’s return. However, just when Latina believes that nothing but joy and happiness awaits her in this peaceful little town, a woman named Helmine suddenly appears, changing everything. Latina is beautiful, but so is Helmine. Latina is close to Dale, yet Helmine seems to understand him even better than she does. Most importantly, Latina is still a little girl, while Helmine is a grown woman who can stand by Dale’s side. Overwhelmed by these confusing thoughts, Latina pushes herself to change, trying to appear older and more mature. Yet deep down, she remains terribly insecure. Dale still sees her as a child, the little daughter he has cared for since she was young. It seems as though Latina’s hidden feelings may never reach his heart. Then, one day, an opportunity for Latina to prove to Dale that she has grown up finally arrives: the Festival Night of Ahmar, the Crimson God. For the first time in her life, Latina receives help from her two friends, Chloe and Sylvia, who do her makeup before she heads out to enjoy the festival. Already a lovely girl, Latina now looks even more like a beautiful young lady. How will Dale react when he sees this more mature side of Latina? Will her heartfelt emotions and “confession” finally reach his heart? With her signature sweet storytelling style, CHIROLU turns a new page in the charming journey of the “father and daughter,” Dale and Latina. Where will this complicated love story, featuring an incredibly clueless “father” as its male protagonist, ultimately lead? Stay tuned for its release this March!", 
    descriptionJa: "レビュー： 故郷ティスロウを離れ、小さな街クロイツへと帰ってきたラティナと、ちょっぴり鈍感な冒険者の「お父さん」。第3巻では、二人の愛らしい物語が再び紡がれていきます。地平線には鮮やかな虹が輝き、守護神たちがいつも見守っている美しい街、クロイツ。そして、ラティナの帰りを心待ちにしているリタとケニスも、以前と変わらずそこにいます。しかし、この穏やかな小さな街で待っているのは喜びと幸せだけだと思っていたラティナの前に、ヘルミネという女性が突然現れ、すべてが変わり始めます。ラティナは美しい少女ですが、ヘルミネもまた美しい女性です。ラティナはデイルと親しいものの、ヘルミネは彼女以上にデイルのことをよく理解しています。そして何より、ラティナはまだ幼い少女であるのに対し、ヘルミネはデイルの隣に並ぶことのできる大人の女性なのです。さまざまな思いが入り乱れる中、ラティナは自分を変えようとし、少しでも大人らしく、成熟した姿を見せようと努力します。しかし、心の奥底では大きな不安を抱えたままでした。デイルにとって、ラティナは今も幼い頃から大切に育ててきた娘であり、まだ子供なのです。ラティナが胸の内に秘めている想いは、いつまでも彼の心には届かないように思えました。そんなある日、ラティナが自分の成長をデイルに証明する機会がついに訪れます。それは、赤の神アフマルの祭りの夜です。ラティナは生まれて初めて、友人のクロエとシルビアに化粧をしてもらい、お祭りへと出かけます。もともと可愛らしかった彼女は、さらに美しく、魅力的な少女へと変身します。そんな大人びたラティナの姿を目にしたデイルは、いったいどのような反応を見せるのでしょうか。ラティナの胸のときめきと「告白」は、果たして彼の心に届くのでしょうか。CHIROLU先生ならではの甘く優しい筆致で、デイルとラティナという「親子」の愛らしい旅路に、新たな一ページが刻まれます。とびきり鈍感な「お父さん」を主人公とする、このもどかしい恋物語は、いったいどこへ向かうのでしょうか。3月の発売をどうぞお楽しみに！" 
   },
      { name: "Vì con gái, tôi có thể đánh bại cả ma vương – Tập 2",
    price: 104000,
    category: "Truyện anime",
    stock: 80,

    description: "Dale đưa Latina về thăm quê nhà Tislow. Cô bé háo hức với chuyến đi xa đầu tiên và mong được nhìn thấy biển.",

    file: "23.jpg",
    kw: "manga",
    nameEn: "If It’s for My Daughter, I’d Even Defeat a Demon Lord – Vol. 2",
    nameJa: "うちの娘の為ならば、俺はもしかしたら魔王も倒せるかもしれない。 第2巻",
    descriptionEn: "Dale takes Latina to his hometown of Tislow. Excited about her first long journey, she looks forward to seeing the ocean.",
    descriptionJa: "デイルはラティナを連れて故郷ティスロウへ向かいます。初めての遠出に胸を弾ませるラティナは、海を見るのを楽しみにしています。"
   },

   { name: "Vì con gái, tôi có thể đánh bại cả ma vương – Tập 4",
    price: 108000,
    category: "Truyện anime",
    stock: 80,

    description: "Sau đêm lễ hội Ahmar, Dale vẫn bối rối trước lời bộc bạch của Latina. Trong lúc đó, người bạn thuở nhỏ Rudolph cũng thổ lộ tình cảm với cô.",

    file: "24.jpg",
    kw: "manga",
    nameEn: "If It’s for My Daughter, I’d Even Defeat a Demon Lord – Vol. 4",
    nameJa: "うちの娘の為ならば、俺はもしかしたら魔王も倒せるかもしれない。 第4巻",
    descriptionEn: "After the Ahmar festival, Dale struggles to make sense of Latina’s confession. Meanwhile, her childhood friend Rudolph tells her how he feels.",
    descriptionJa: "アフマルの祭りの後、デイルはラティナが打ち明けた気持ちに戸惑います。そんな中、幼なじみのルドルフもラティナに想いを伝えます。"
   },

   { name: "Vì con gái, tôi có thể đánh bại cả ma vương – Tập 5",
    price: 110000,
    category: "Truyện anime",
    stock: 80,

    description: "Latina nhận ra thân phận Ma vương thứ Tám có thể khiến những người cô yêu quý gặp nguy hiểm. Dale lên đường đối đầu với các ma vương còn lại để bảo vệ cô.",

    file: "25.jpg",
    kw: "manga",
    nameEn: "If It’s for My Daughter, I’d Even Defeat a Demon Lord – Vol. 5",
    nameJa: "うちの娘の為ならば、俺はもしかしたら魔王も倒せるかもしれない。 第5巻",
    descriptionEn: "Latina realizes that being the Eighth Demon Lord could endanger her loved ones. Dale sets out to confront the other demon lords and protect her.",
    descriptionJa: "第八の魔王である自分の存在が、大切な人たちを危険にさらすと気づいたラティナ。デイルは彼女を守るため、ほかの魔王たちに立ち向かいます。"
   },

   { name: "Vì con gái, tôi có thể đánh bại cả ma vương – Tập 6",
    price: 112000,
    category: "Truyện anime",
    stock: 80,

    description: "Sau cuộc chiến với các ma vương, Dale đoàn tụ với Latina và cả hai trở về Kreuz. Tập này còn có một câu chuyện về cha mẹ Latina.",

    file: "26.jpg",
    kw: "manga",
    nameEn: "If It’s for My Daughter, I’d Even Defeat a Demon Lord – Vol. 6",
    nameJa: "うちの娘の為ならば、俺はもしかしたら魔王も倒せるかもしれない。 第6巻",
    descriptionEn: "After battling the demon lords, Dale reunites with Latina, and they return to Kreuz. This volume also includes a story about Latina’s parents.",
    descriptionJa: "魔王たちとの戦いを終えたデイルはラティナと再会し、二人でクロイツへ戻ります。ラティナの両親を描く物語も収録されています。"
   },

   { name: "Vì con gái, tôi có thể đánh bại cả ma vương – Tập 7",
    price: 115000,
    category: "Truyện anime",
    stock: 80,

    description: "Trở lại cuộc sống yên bình ở Kreuz, Latina bí mật thử làm một món ăn. Vint cũng mang về những vị khách lông xù khiến mọi người một phen náo động.",

    file: "27.jpg",
    kw: "manga",
    nameEn: "If It’s for My Daughter, I’d Even Defeat a Demon Lord – Vol. 7",
    nameJa: "うちの娘の為ならば、俺はもしかしたら魔王も倒せるかもしれない。 第7巻",
    descriptionEn: "Back in peaceful Kreuz, Latina secretly tries out a recipe. Vint brings home some furry guests who stir up a commotion.",
    descriptionJa: "クロイツでの穏やかな日常に戻ったラティナは、こっそりある料理に挑戦します。ヴィントが連れてきた毛むくじゃらの客たちも、ひと騒動を巻き起こします。"
   },

   { name: "Vì con gái, tôi có thể đánh bại cả ma vương – Tập 8",
    price: 120000,
    category: "Truyện anime",
    stock: 80,

    description: "Chuyến thăm của Chrysos đưa Latina vào giới thượng lưu, nơi cô phải làm quen với những phép tắc mới. Tập này còn có một lễ cưới bất ngờ.",

    file: "28.jpg",
    kw: "manga",
    nameEn: "If It’s for My Daughter, I’d Even Defeat a Demon Lord – Vol. 8",
    nameJa: "うちの娘の為ならば、俺はもしかしたら魔王も倒せるかもしれない。 第8巻",
    descriptionEn: "Chrysos’s visit draws Latina into high society, where she must learn unfamiliar rules of etiquette. This volume also features a surprise wedding.",
    descriptionJa: "クリュソスの訪問をきっかけに、ラティナは社交界に足を踏み入れ、慣れない作法に向き合います。この巻では、意外な結婚式も描かれます。"
   },

   { name: "Đồ dùng gia đình, nhu yếu phẩm hàng ngày, bột giặt Attack, nước xả vải, màng bọc thực phẩm, đồ dùng nhà bếp", 
    price: 1199300, 
    category: "Nhà & vật dụng", 
    stock: 80, 

    description: "Cảm ơn bạn đã xem. Đây là một bộ sản phẩm gồm chất tẩy rửa, đồ dùng nhà bếp và các nhu yếu phẩm hàng ngày♪ [Nội dung bộ sản phẩm] ・Nước giặt Attack ZERO dạng refill ・Nước giặt dạng refill màu hồng ・Màng bọc thực phẩm ・Bát súp ・Phụ kiện nhà bếp, đồ dùng đựng thực phẩm ・Các nhu yếu phẩm hàng ngày và đồ dùng linh tinh khác Tất cả những gì hiển thị trong ảnh sẽ được bán cùng nhau. Đây là một bộ sản phẩm giá trị tuyệt vời với nhiều vật dụng tiêu hao và đồ dùng nhà bếp có thể sử dụng trong cuộc sống hàng ngày! Bạn có muốn sử dụng nó cho gia đình mình, tích trữ hoặc mua số lượng lớn không? [Tình trạng sản phẩm] Vì đây là hàng lưu trữ nên có thể có một số vết xước hoặc bụi bẩn trên bao bì. Vui lòng kiểm tra ảnh để biết chi tiết về tình trạng, số lượng còn lại và tình trạng sử dụng của từng mặt hàng. *Chúng tôi không bán lẻ từng mặt hàng. *Tất ​​cả những gì hiển thị trong ảnh đều được bao gồm. *Vui lòng kiểm tra và hiểu rõ nội dung trước khi mua. Chúng tôi đang cung cấp bộ sản phẩm này với giá cả tuyệt vời, vì vậy hãy cân nhắc nhé! Tất cả những gì hiển thị trong ảnh đều được bao gồm. Không có gì hơn những gì được hiển thị trong ảnh, vì vậy vui lòng kiểm tra ảnh. Đây là những mặt hàng chưa qua sử dụng, nhưng do được lưu trữ trong kho nên bao bì bên ngoài có thể bị bẩn, móp hoặc rách. Chúng tôi không phải là nhà bán lẻ chuyên nghiệp. Xin lưu ý rằng chúng tôi không biết phương pháp lắp ráp hoặc thông số kỹ thuật. Để biết chi tiết, vui lòng xem trang web của nhà sản xuất. [Lưu ý] ・Vui lòng hỏi bất kỳ câu hỏi nào trước khi mua hàng. ・Chúng tôi không chấp nhận thương lượng giá cho bất kỳ sản phẩm nào của chúng tôi. ・Một số sản phẩm cũng được bán tại cửa hàng vật lý của chúng tôi, vì vậy chúng có thể hết hàng tùy thuộc vào thời điểm bạn mua hàng. ・Chúng tôi không thể cấp hóa đơn. Mong bạn thông cảm trước. ・Chúng tôi đóng cửa vào thứ Năm, vì vậy chúng tôi sẽ liên hệ với bạn vào một ngày khác. Cảm ơn sự thông cảm của bạn. [Về vận chuyển] Sản phẩm sẽ được đóng gói đơn giản. Thời gian vận chuyển khoảng 3-5 ngày. Chúng tôi đóng cửa vào thứ Năm, vì vậy chúng tôi không thể trả lời vào ngày đó.", 

    file: "3.jpg", 
    kw: "Belongings",
    warehouse: 80,
    brand: "Nhiều thương hiệu",
    brandEn: "Multiple brands",
    brandJa: "複数のブランド",
    nameEn: "Household goods, daily necessities, Attack laundry detergent, fabric softener, plastic food wrap, kitchenware.", 
    nameJa: "家庭用品、日用品、アタック洗濯洗剤、柔軟剤、食品用ラップ、キッチン用品。", 
    descriptionEn: "Thank you for viewing our listing. This is a bundle of cleaning products, kitchenware, and daily necessities♪ [Set Contents] ・Attack ZERO laundry detergent refill ・Pink laundry detergent refill ・Plastic food wrap ・Soup bowls ・Kitchen accessories and food storage containers ・Other daily necessities and miscellaneous household items. Everything shown in the photos is sold together as a set. This is a great-value bundle containing various consumables and kitchen items that can be used in everyday life! Perfect for household use, stocking up, or buying in bulk. [Product Condition] As these items have been kept in storage, there may be scratches or dirt on the packaging. Please check the photos for details regarding the condition, remaining quantity, and usage status of each item. *Items are not sold separately. *Everything shown in the photos is included. *Please carefully review and understand the contents before purchasing. We are offering this bundle at a great price, so please consider purchasing it! Everything shown in the photos is included. No additional items are included, so please check the photos carefully. These items are unused, but due to warehouse storage, the outer packaging may be dirty, dented, or torn. We are not a specialized retailer. Please note that we are unable to provide information regarding assembly methods or product specifications. For further details, please visit the manufacturer's website. [Important Notes] ・Please ask any questions before purchasing. ・We do not accept price negotiations on any of our products. ・Some products are also sold at our physical store and may be out of stock depending on the timing of your purchase. ・We are unable to issue invoices. Thank you for your understanding. ・We are closed on Thursdays, so we will respond on another day. Thank you for your understanding. [Shipping Information] Products will be shipped in simple packaging. Shipping will take approximately 3–5 days. As we are closed on Thursdays, we are unable to respond on that day.", 
    descriptionJa: "ご覧いただきありがとうございます。洗剤やキッチン用品、日用品などをまとめたセットです♪【セット内容】・アタックZERO 洗濯洗剤 詰め替え用 ・ピンク色の洗濯洗剤 詰め替え用 ・食品用ラップ ・スープボウル ・キッチン小物、食品保存容器 ・その他の日用品、生活雑貨など。写真に写っているものをすべてまとめて販売いたします。普段の生活で使える消耗品やキッチン用品がたくさん入った、大変お得なセットです！ご家庭での使用やストック、まとめ買いにいかがでしょうか？【商品状態】保管品のため、パッケージに多少の傷や汚れがある場合がございます。各商品の状態、残量、使用状況などの詳細については、写真をご確認ください。※バラ売りはいたしません。※写真に写っているものがすべてとなります。※内容をよくご確認、ご理解のうえご購入ください。大変お得な価格で出品しておりますので、ぜひご検討ください！写真に写っているものがすべてとなります。写真にないものは付属いたしませんので、必ず写真をご確認ください。未使用品ですが、倉庫保管品のため、外装に汚れ、へこみ、破れなどがある場合がございます。当方は専門店ではございません。組み立て方法や製品の仕様などについては分かりかねますので、ご了承ください。詳細につきましては、メーカーのホームページをご確認ください。【注意事項】・ご不明な点がございましたら、ご購入前にご質問ください。・当店の商品はすべてお値下げ交渉をお断りしております。・一部の商品は実店舗でも販売しているため、ご購入のタイミングによっては在庫切れとなる場合がございます。・請求書の発行はできかねますので、あらかじめご了承ください。・木曜日は定休日のため、ご連絡は別の日となります。ご理解のほどよろしくお願いいたします。【発送について】商品は簡易梱包にて発送いたします。発送までに3～5日程度お時間をいただきます。木曜日は定休日のため、ご返信できませんのでご了承ください。" 
   },

   { name: "Máy hút bụi vải điện, sạc USB, 6 lưỡi dao, quay tốc độ cao, kèm lưỡi dao thay thế, không dây Type-C.", 
    price: 259250, 
    category: "Nhà & vật dụng", 
    stock: 80, 

    description: "Cảm ơn bạn đã xem. Đây là một bộ sản phẩm gồm chất tẩy rửa, đồ dùng nhà bếp và các nhu yếu phẩm hàng ngày♪ [Nội dung bộ sản phẩm] ・Nước giặt Attack ZERO dạng refill ・Nước giặt dạng refill màu hồng ・Màng bọc thực phẩm ・Bát súp ・Phụ kiện nhà bếp, đồ dùng đựng thực phẩm ・Các nhu yếu phẩm hàng ngày và đồ dùng linh tinh khác Tất cả những gì hiển thị trong ảnh sẽ được bán cùng nhau. Đây là một bộ sản phẩm giá trị tuyệt vời với nhiều vật dụng tiêu hao và đồ dùng nhà bếp có thể sử dụng trong cuộc sống hàng ngày! Bạn có muốn sử dụng nó cho gia đình mình, tích trữ hoặc mua số lượng lớn không? [Tình trạng sản phẩm] Vì đây là hàng lưu trữ nên có thể có một số vết xước hoặc bụi bẩn trên bao bì. Vui lòng kiểm tra ảnh để biết chi tiết về tình trạng, số lượng còn lại và tình trạng sử dụng của từng mặt hàng. *Chúng tôi không bán lẻ từng mặt hàng. *Tất ​​cả những gì hiển thị trong ảnh đều được bao gồm. *Vui lòng kiểm tra và hiểu rõ nội dung trước khi mua. Chúng tôi đang cung cấp bộ sản phẩm này với giá cả tuyệt vời, vì vậy hãy cân nhắc nhé! Tất cả những gì hiển thị trong ảnh đều được bao gồm. Không có gì hơn những gì được hiển thị trong ảnh, vì vậy vui lòng kiểm tra ảnh. Đây là những mặt hàng chưa qua sử dụng, nhưng do được lưu trữ trong kho nên bao bì bên ngoài có thể bị bẩn, móp hoặc rách. Chúng tôi không phải là nhà bán lẻ chuyên nghiệp. Xin lưu ý rằng chúng tôi không biết phương pháp lắp ráp hoặc thông số kỹ thuật. Để biết chi tiết, vui lòng xem trang web của nhà sản xuất. [Lưu ý] ・Vui lòng hỏi bất kỳ câu hỏi nào trước khi mua hàng. ・Chúng tôi không chấp nhận thương lượng giá cho bất kỳ sản phẩm nào của chúng tôi. ・Một số sản phẩm cũng được bán tại cửa hàng vật lý của chúng tôi, vì vậy chúng có thể hết hàng tùy thuộc vào thời điểm bạn mua hàng. ・Chúng tôi không thể cấp hóa đơn. Mong bạn thông cảm trước. ・Chúng tôi đóng cửa vào thứ Năm, vì vậy chúng tôi sẽ liên hệ với bạn vào một ngày khác. Cảm ơn sự thông cảm của bạn. [Về vận chuyển] Sản phẩm sẽ được đóng gói đơn giản. Thời gian vận chuyển khoảng 3-5 ngày. Chúng tôi đóng cửa vào thứ Năm, vì vậy chúng tôi không thể trả lời vào ngày đó.", 

    file: "4.jpg", 
    kw: "Belongings",
    nameEn: "Electric Fabric Shaver, USB Rechargeable, 6-Blade Design, High-Speed Rotation, Includes Replacement Blade, Cordless, Type-C Charging.", 
    nameJa: "電動毛玉取り器、USB充電式、6枚刃、高速回転、替え刃付き、コードレス、Type-C充電対応", 
    descriptionEn: "Thank you for viewing our listing. This is a bundle of cleaning products, kitchenware, and daily necessities♪ [Set Contents] ・Attack ZERO laundry detergent refill ・Pink laundry detergent refill ・Plastic food wrap ・Soup bowls ・Kitchen accessories and food storage containers ・Other daily necessities and miscellaneous household items. Everything shown in the photos is sold together as a set. This is a great-value bundle containing various consumables and kitchen items for everyday use! Perfect for household use, stocking up, or buying in bulk. [Product Condition] As these items have been kept in storage, there may be some scratches or dirt on the packaging. Please check the photos for details regarding the condition, remaining quantity, and usage status of each item. ※Items are not sold separately. ※Everything shown in the photos is included. ※Please carefully review and understand the contents before purchasing. We are offering this bundle at a great price, so please consider purchasing it! Everything shown in the photos is included. No additional items are included, so please check the photos carefully. These items are unused, but due to warehouse storage, the outer packaging may be dirty, dented, or torn. We are not a specialized retailer. Please note that we are unable to provide information regarding assembly methods or product specifications. For further details, please visit the manufacturer's website. [Important Notes] ・Please ask any questions before purchasing. ・We do not accept price negotiations on any of our products. ・Some products are also sold at our physical store and may be out of stock depending on the timing of your purchase. ・We are unable to issue invoices. Thank you for your understanding. ・We are closed on Thursdays, so we will respond on another day. Thank you for your understanding. [Shipping Information] Products will be shipped in simple packaging. Items will be dispatched within approximately 3–5 days. As we are closed on Thursdays, we are unable to respond on that day.", 
    descriptionJa: "ご覧いただきありがとうございます。洗剤やキッチン用品、日用品などをまとめたセットです♪【セット内容】・アタックZERO 洗濯洗剤 詰め替え用 ・ピンク色の洗濯洗剤 詰め替え用 ・食品用ラップ ・スープボウル ・キッチン小物、食品保存容器 ・その他の日用品、生活雑貨など。写真に写っているものをすべてまとめて販売いたします。日常生活で使える消耗品やキッチン用品がたくさん入った、大変お得なセットです！ご家庭での使用やストック、まとめ買いにいかがでしょうか？【商品状態】保管品のため、パッケージに多少の傷や汚れがある場合がございます。各商品の状態、残量、使用状況などの詳細については、写真をご確認ください。※バラ売りはいたしません。※写真に写っているものがすべてとなります。※内容をよくご確認、ご理解のうえご購入ください。大変お得な価格で出品しておりますので、ぜひご検討ください！写真に写っているものがすべてとなります。写真に写っていないものは付属いたしませんので、必ず写真をご確認ください。未使用品ですが、倉庫保管品のため、外装に汚れ、へこみ、破れなどがある場合がございます。当方は専門店ではございません。組み立て方法や製品の仕様などについては分かりかねますので、ご了承ください。詳細につきましては、メーカーのホームページをご確認ください。【注意事項】・ご不明な点がございましたら、ご購入前にご質問ください。・当店の商品はすべてお値下げ交渉をお断りしております。・一部の商品は実店舗でも販売しているため、ご購入のタイミングによっては在庫切れとなる場合がございます。・請求書の発行はできかねますので、あらかじめご了承ください。・木曜日は定休日のため、ご連絡は別の日となります。ご理解のほどよろしくお願いいたします。【発送について】商品は簡易梱包にて発送いたします。発送までに3～5日程度お時間をいただきます。木曜日は定休日のため、ご返信できませんのでご了承ください" 
   },

   { name: "YONEX Vợt Cầu Lông Sợi Carbon 1 Cây 4U Siêu Bền Nhẹ Phù Hợp Tập Luyện Và Thi Đấu", 
    price: 304000, 
    category: "Thể thao ngoài trời", 
    stock: 80, 

    description: "Quà tặng: 1 cuốn cán vợt + 1 bộ cước YONEX được căng sẵn + 1 túi đựng vợt cao cấp. Chào mừng bạn đến với cửa hàng của chúng tôi! Khi nhận được sản phẩm, vui lòng xác nhận đã nhận hàng. Cửa hàng rất mong nhận được đánh giá 5 sao từ quý khách. Nếu không hài lòng với dịch vụ giao hàng, vui lòng phân biệt giữa dịch vụ của cửa hàng và đơn vị vận chuyển, vì cửa hàng không thể trực tiếp kiểm soát quá trình giao hàng. Nếu sản phẩm gặp vấn đề hoặc có sự cố trong quá trình vận chuyển, vui lòng liên hệ với cửa hàng để được hỗ trợ và giải quyết.", 

    file: "5.jpg", 
    kw: "Belongings",
    nameEn: "YONEX Carbon Fiber Badminton Racket, 1 Piece, 4U, Ultra-Lightweight and Durable, Suitable for Training and Competition.", 
    nameJa: "YONEX（ヨネックス）カーボンファイバーバドミントンラケット 1本、4U、超軽量・高耐久、練習・試合用。", 
    descriptionEn: "TFree gifts: 1 racket grip wrap + 1 set of pre-strung YONEX strings + 1 premium racket bag. Welcome to our store! Once you receive your product, please confirm receipt of your order. We greatly appreciate your 5-star reviews. If you are dissatisfied with the delivery service, please distinguish between our store's service and the shipping company's service, as we cannot directly control the shipping process. If there are any issues with the product or during transportation, please contact our store for assistance and a suitable solution.", 
    descriptionJa: "無料特典：グリップテープ1個＋張り上げ済みYONEXガット1セット＋高級ラケットバッグ1個。当店へようこそ！商品をお受け取りになりましたら、受取確認をお願いいたします。星5つの評価をいただけますと大変嬉しく思います。配送サービスにご満足いただけない場合は、当店のサービスと配送業者のサービスを分けてご評価ください。当店では配送過程を直接管理することができません。商品に不具合がある場合や配送中に問題が発生した場合は、当店までお問い合わせください。適切なサポートと対応をさせていただきます" 
   },

   { name: "Xe đạp Nhật bản Maruishi chính hãng", 
    price: 2342000, 
    category: "Thể thao ngoài trời", 
    stock: 80, 

    description: "Maruishi là một trong những thương hiệu xe đạp lâu đời nhất của Nhật Bản, với lịch sử phát triển hơn 100 năm. Ra đời vào cuối thế kỷ 19, Maruishi đã xây dựng uy tín và danh tiếng nhờ những sản phẩm chất lượng cao, đáp ứng nhu cầu di chuyển và thể thao của người dân Nhật Bản. Từ những chiếc xe đạp đầu tiên được sản xuất thủ công, thương hiệu không ngừng cải tiến công nghệ để tạo ra các dòng sản phẩm vượt trội, đồng hành cùng nhiều thế hệ trên khắp thế giới.", 

    file: "6.jpg", 
    kw: "Belongings",
    nameEn: "Genuine Maruishi Japanese Bicycle.", 
    nameJa: "日本ブランドの丸石（Maruishi）正規品自転車", 
    descriptionEn: "Maruishi is one of Japan's oldest bicycle brands, with a history spanning more than 100 years. Founded in the late 19th century, Maruishi has built its reputation through high-quality products that meet the transportation and sporting needs of Japanese consumers. Starting with its first handcrafted bicycles, the brand has continuously improved its technology to develop superior products, accompanying generations of cyclists around the world.", 
    descriptionJa: "丸石（Maruishi）は、100年以上の歴史を誇る日本で最も歴史のある自転車ブランドの一つです。19世紀末に誕生した丸石は、日本の人々の日常の移動やスポーツのニーズに応える高品質な製品を通じて、確かな信頼と評価を築いてきました。創業当初の手作り自転車から、絶え間ない技術革新によって優れた製品を生み出し、世界中の幅広い世代の人々に寄り添い続けています" 
   },

   { name: "Đồ chơi giáo dục rèn luyện trí não Rubik's Cube 3x3x3 (2 mảnh) - Hoàn hảo để giết thời gian và giảm căng thẳng.", 
    price: 100000, 
    category: "Đồ chơi", 
    stock: 80, 

    description: "Đây là một trò chơi xếp hình kiểu Rubik's Cube 3x3x3, một món đồ chơi tuyệt vời giúp rèn luyện trí não và phục vụ mục đích giáo dục. Sản phẩm có kích thước nhỏ gọn với chiều dài 5,3 cm, chiều rộng 5,3 cm và chiều cao 5,3 cm. Đây không phải là loại Rubik dành cho giải đấu tốc độ mà là trò chơi giúp bạn giải trí và thư giãn. Những khối lập phương nhiều màu sắc giúp kích thích sự phát triển trí tuệ và khả năng sáng tạo của trẻ. Thiết kế nhỏ gọn giúp bạn dễ dàng mang theo khi ra ngoài hoặc đi du lịch.", 

    file: "7.jpg", 
    kw: "Belongings",
    nameEn: "Rubik's Cube 3x3x3 Educational Brain Training Toy (2-Piece Set) – Perfect for Passing the Time and Relieving Stress.", 
    nameJa: "ルービックキューブ 3×3×3 知育玩具・脳トレ（2個セット）－ 暇つぶしやストレス解消に最適", 
    descriptionEn: "This is a 3x3x3 Rubik's Cube-style puzzle, an excellent toy for brain training and educational purposes. It features a compact design measuring 5.3 cm in length, 5.3 cm in width, and 5.3 cm in height. Rather than being designed for speedcubing, this puzzle is intended for casual enjoyment and relaxation. Its colorful cubes help stimulate children's intellectual development and creativity. The compact size makes it easy to carry and enjoy while going out or traveling.", 
    descriptionJa: "こちらは3×3×3のルービックキューブ型パズルです。脳トレや知育に最適なおもちゃです。サイズは縦5.3cm、横5.3cm、高さ5.3cmとコンパクトです。スピードキューブ競技向けではなく、ゆっくりと楽しみながらリラックスできるタイプのパズルです。カラフルなキューブは、お子様の知的発達や創造力を刺激します。コンパクトなサイズなので、お出かけや旅行の際にも気軽に持ち運んで楽しむことができます。" 
   },

    { name: "Lắp ráp mô hình 3D",
    price: 150000,
    category: "Đồ chơi",
    stock: 80,

    description: "Bộ đồ chơi lắp ráp mô hình cối xay gió 3D bằng gỗ. Bạn có thể tách các chi tiết khỏi tấm gỗ và ghép chúng lại theo các khớp có sẵn. Sau khi lắp xong, bạn có thể trưng bày mô hình trên bàn hoặc kệ.",

    file: "8.jpg",
    kw: "wooden,windmill,puzzle",
    nameEn: "3D Wooden Windmill Model Kit",
    nameJa: "木製3D風車模型組み立てキット",
    descriptionEn: "A toy kit for building a 3D wooden windmill. Pop the pieces out of the wooden sheets and fit them together using the pre-cut slots. Once assembled, the model can be displayed on a desk or shelf.",
    descriptionJa: "木製の風車を組み立てる立体模型キットです。木の板からパーツを取り外し、切り込みに合わせて組み立てます。完成した模型は机や棚に飾れます。"
   },

      { name: "Kimono truyền thống Nhật Bản",
    price: 650000,
    category: "Thời trang",
    stock: 80,

    description: "Kimono truyền thống Nhật Bản có dáng áo dài, tay rộng và vạt trước xếp chéo. Áo có thể phối cùng đai obi khi đi lễ hội, tham gia sự kiện văn hóa hoặc chụp ảnh.",

    file: "9.jpg",
    kw: "japanese,kimono",
    nameEn: "Traditional Japanese Kimono",
    nameJa: "日本の伝統的な着物",
    descriptionEn: "A traditional Japanese kimono with a long silhouette, wide sleeves, and an overlapping front. Pair it with an obi sash for festivals, cultural events, or photo shoots.",
    descriptionJa: "丈が長く、袖が広く、前身頃を重ねて着る日本の伝統的な着物です。帯を合わせて、お祭りや文化行事、写真撮影などで着用できます。"
   },
      { name: "Áo kimono truyền thống Nhật Bản cho nam",
    price: 690000,
    category: "Thời trang",
    stock: 80,

    description: "Áo kimono truyền thống Nhật Bản dành cho nam có dáng dài, tay rộng và hai vạt trước xếp chéo. Có thể phối áo với đai obi dành cho nam khi đi lễ hội, tham gia sự kiện văn hóa hoặc chụp ảnh.",

    file: "10.jpg",
    kw: "mens,japanese,kimono",
    nameEn: "Traditional Japanese Kimono for Men",
    nameJa: "男性用の日本の伝統的な着物",
    descriptionEn: "A traditional Japanese kimono for men with a long cut, wide sleeves, and overlapping front panels. Pair it with a men's obi sash for festivals, cultural events, or photo shoots.",
    descriptionJa: "丈が長く、袖が広く、前身頃を重ねて着る男性用の伝統的な着物です。男性用の帯を合わせて、お祭りや文化行事、写真撮影などで着用できます。"
   },

      { name: "Shiromuku (白無垢) & Uchikake (打掛) – Trang phục cưới truyền thống Nhật Bản",
    price: 2500000,
    category: "Thời trang",
    stock: 80,

    description: "Hai kiểu trang phục cô dâu truyền thống của Nhật Bản. Shiromuku là lễ phục trắng, thường được mặc trong lễ cưới theo nghi thức Thần đạo. Uchikake là áo khoác ngoài mặc phủ lên kimono, có thể có màu sắc rực rỡ và họa tiết trang trí. Cả hai đều có thể dùng để chụp ảnh cưới.",

    file: "11.jpg",
    kw: "japanese,bridal,kimono",
    nameEn: "Shiromuku & Uchikake – Traditional Japanese Bridal Wear",
    nameJa: "白無垢・打掛 – 日本の伝統的な花嫁衣装",
    descriptionEn: "Two styles of traditional Japanese bridal wear. Shiromuku is an all-white bridal outfit often worn at Shinto wedding ceremonies. Uchikake is an outer robe worn over a kimono and can feature vivid colors and decorative patterns. Both styles can be worn for wedding photos.",
    descriptionJa: "日本の伝統的な花嫁衣装の二つのスタイルです。白無垢は全身を白で統一した婚礼衣装で、神前式でよく着用されます。打掛は着物の上に羽織る衣装で、鮮やかな色や華やかな柄のものもあります。どちらも婚礼写真の撮影に着用できます。"
   },

      { name: "Mì ramen ăn liền – Bộ 10 gói",
    price: 150000,
    category: "Thực phẩm & Đồ uống",
    stock: 80,

    description: "Bộ gồm 10 gói mì ramen ăn liền, mỗi gói dùng cho một phần ăn. Nấu mì theo hướng dẫn trên bao bì và thêm trứng, rau hoặc thịt tùy thích.",

    file: "12.jpg",
    kw: "instant,ramen",
    nameEn: "Instant Ramen Noodles – 10-Pack",
    nameJa: "インスタントラーメン 10袋セット",
    descriptionEn: "This set includes 10 packets of instant ramen, each containing one serving. Cook the noodles according to the package instructions and add eggs, vegetables, or meat to taste.",
    descriptionJa: "1食分ずつ個包装されたインスタントラーメンの10袋セットです。袋に記載された作り方に従って調理し、お好みで卵、野菜、肉などを加えてお召し上がりください。"
   },

      { name: "Combo nguyên liệu lẩu Sukiyaki Nhật Bản – 2–3 người",
    price: 329000,
    category: "Thực phẩm & Đồ uống",
    stock: 80,

    description: "Combo nguyên liệu nấu lẩu sukiyaki kiểu Nhật cho 2–3 người, gồm thịt bò thái lát mỏng, đậu phụ, cải thảo, nấm kim châm, mì shirataki và sốt sukiyaki vị mặn ngọt. Đun nóng sốt rồi cho các nguyên liệu vào nấu chín và dùng nóng.",

    file: "13.jpg",
    kw: "sukiyaki,japanese,hotpot",
    nameEn: "Japanese Sukiyaki Hot Pot Kit – Serves 2–3",
    nameJa: "すき焼き食材セット（2～3人前）",
    descriptionEn: "A Japanese sukiyaki hot pot kit for 2–3 people. It includes thinly sliced beef, tofu, napa cabbage, enoki mushrooms, shirataki noodles, and sweet-savory sukiyaki sauce. Heat the sauce, add the ingredients, cook through, and serve hot.",
    descriptionJa: "2～3人前のすき焼き食材セットです。牛薄切り肉、豆腐、白菜、えのき、しらたき、甘辛いすき焼きのたれが入っています。たれを温めて具材を加え、火が通ったら熱いうちにお召し上がりください。"
   },

      { name: "Bột trà xanh Matcha Nhật Bản – 40 g",
    price: 189000,
    category: "Thực phẩm & Đồ uống",
    stock: 80,

    description: "Gói 40 g bột trà xanh matcha Nhật Bản, có vị thanh và hơi đắng. Có thể đánh bột với nước ấm để uống hoặc thêm sữa để pha matcha latte. Bột cũng có thể dùng để làm bánh và kem.",

    file: "14.jpg",
    kw: "matcha,green-tea",
    nameEn: "Japanese Matcha Green Tea Powder – 40 g",
    nameJa: "日本の抹茶パウダー 40g",
    descriptionEn: "A 40 g pack of Japanese matcha green tea powder with a light, slightly bitter taste. Whisk it with warm water or add milk to make a matcha latte. It can also be used in baking and ice cream.",
    descriptionJa: "すっきりとした味わいとほのかな苦みが特徴の日本の抹茶パウダーです。1袋40g入り。ぬるま湯で点てたり、牛乳を加えて抹茶ラテにしたりできます。焼き菓子やアイスクリーム作りにも使えます。"
   },
      { name: "Sữa rửa mặt tạo bọt CeraVe Foaming Cleanser – 236 ml",
    price: 329000,
    category: "Làm đẹp & Chăm sóc cá nhân",
    stock: 80,

    description: "Sữa rửa mặt dạng gel tạo bọt dành cho da thường đến da dầu. Sản phẩm giúp nhẹ nhàng loại bỏ bụi bẩn và dầu thừa. Công thức chứa ba loại ceramide thiết yếu giúp duy trì hàng rào bảo vệ tự nhiên của da.",

    file: "15.jpg",
    kw: "cerave,foaming-cleanser",
    nameEn: "CeraVe Foaming Cleanser – 236 ml",
    nameJa: "CeraVe フォーミングクレンザー（洗顔料）236 mL",
    descriptionEn: "A foaming gel cleanser for normal to oily skin. It gently removes dirt and excess oil. The formula contains three essential ceramides to help maintain the skin's natural protective barrier.",
    descriptionJa: "普通肌から脂性肌向けの泡立つジェル洗顔料です。汚れや余分な皮脂をやさしく洗い流します。3種類の必須セラミドを配合し、肌本来のバリア機能を保つのを助けます。"
   },
      { name: "Gel ngừa mụn Decumar Advanced – 20 g",
    price: 115000,
    category: "Làm đẹp & Chăm sóc cá nhân",
    stock: 80,

    description: "Gel chăm sóc da dễ nổi mụn, dạng tuýp 20 g. Công thức chứa nano curcumin, axit salicylic và chiết xuất rau má. Gel có màu vàng cam trong và mùi nghệ nhẹ.",

    file: "16.jpg",
    kw: "decumar,skincare,gel",
    nameEn: "Decumar Advanced Gel for Acne-Prone Skin – 20 g",
    nameJa: "Decumar Advanced ニキビができやすい肌向けケアジェル 20 g",
    descriptionEn: "A skincare gel for acne-prone skin in a 20 g tube. The formula contains nano curcumin, salicylic acid, and centella extract. The gel is translucent yellow-orange with a mild turmeric scent.",
    descriptionJa: "ニキビができやすい肌向けのケアジェルです。1本20 g入り。ナノクルクミン、サリチル酸、ツボクサエキスを配合しています。ジェルは透明感のある黄橙色で、ほのかにウコンが香ります。"
   },
      { name: "Mã kích hoạt Microsoft Office LTSC Professional Plus 2024 – Tiếng Nhật",
    price: 3490000,
    category: "Văn phòng",
    stock: 80,

    description: "Mã kích hoạt dành cho Microsoft Office LTSC Professional Plus 2024 trên Windows. Bộ ứng dụng có Word để soạn thảo văn bản và Excel để làm việc với bảng tính. Có thể chọn giao diện tiếng Nhật khi triển khai Office. Việc kích hoạt yêu cầu giấy phép số lượng lớn hợp lệ.",

    file: "17.jpg",
    kw: "microsoft,office,software",
    nameEn: "Microsoft Office LTSC Professional Plus 2024 Activation Key – Japanese",
    nameJa: "Microsoft Office LTSC Professional Plus 2024 ライセンス認証キー（日本語）",
    descriptionEn: "An activation key for Microsoft Office LTSC Professional Plus 2024 on Windows. The suite includes Word for document editing and Excel for spreadsheets. Japanese can be selected as the display language when deploying Office. Activation requires a valid volume license.",
    descriptionJa: "Windows向けのMicrosoft Office LTSC Professional Plus 2024用ライセンス認証キーです。文書作成用のWordと表計算用のExcelが含まれます。Officeの展開時に表示言語として日本語を選択できます。ライセンス認証には有効なボリュームライセンスが必要です。"
   },
      { name: "Sổ tay A5 bìa cứng kẻ dòng – 160 trang",
    price: 59000,
    category: "Văn phòng",
    stock: 80,

    description: "Sổ tay khổ A5 có bìa cứng và 160 trang giấy kẻ dòng. Thích hợp để ghi chép trong cuộc họp, lên kế hoạch tuần hoặc lập danh sách việc cần làm. Khổ A5 gọn nhẹ, dễ mang theo khi đi làm hoặc đi học.",

    file: "18.jpg",
    kw: "notebook,stationery",
    nameEn: "A5 Hardcover Ruled Notebook – 160 Pages",
    nameJa: "A5ハードカバーノート（横罫・160ページ）",
    descriptionEn: "An A5 hardcover notebook with 160 ruled pages. Use it for meeting notes, weekly plans, or to-do lists. Its compact A5 size makes it easy to carry to work or school.",
    descriptionJa: "横罫入りの用紙を160ページ収めたA5サイズのハードカバーノートです。会議のメモや週の予定、やることリストの記入に使えます。コンパクトなA5サイズで、職場や学校にも持ち運びやすいノートです。"
   },
      { name: "Samsung Galaxy S25 Ultra 256 GB – Đen Tuyền Titan",
    price: 26990000,
    category: "Điện tử",
    stock: 80,

    description: "Điện thoại Samsung Galaxy S25 Ultra màu Đen Tuyền Titan với RAM 12 GB và bộ nhớ trong 256 GB. Máy có màn hình 6,9 inch, camera góc rộng 200 MP và bút S Pen tích hợp để ghi chú hoặc phác thảo.",

    file: "19.jpg",
    kw: "samsung,galaxy-s25-ultra",
    nameEn: "Samsung Galaxy S25 Ultra 256 GB – Titanium Jetblack",
    nameJa: "Samsung Galaxy S25 Ultra 256 GB – チタニウム ジェットブラック",
    descriptionEn: "The Samsung Galaxy S25 Ultra in Titanium Jetblack has 12 GB of RAM and 256 GB of storage. It features a 6.9-inch display, a 200 MP wide-angle camera, and a built-in S Pen for notes and sketches.",
    descriptionJa: "チタニウム ジェットブラックのSamsung Galaxy S25 Ultraです。12 GBのRAMと256 GBのストレージを搭載。6.9インチのディスプレイ、2億画素の広角カメラ、メモやスケッチに使える内蔵Sペンを備えています。"
   },
      { name: "Laptop gaming Lenovo Legion Y7000 – Core i7, RTX 4060",
    price: 24990000,
    category: "Điện tử",
    stock: 80,

    description: "Laptop gaming Lenovo Legion Y7000 có màn hình 15,6 inch, bộ xử lý Intel Core i7-13650HX và card đồ họa rời NVIDIA GeForce RTX 4060 8 GB. Máy có RAM 24 GB và SSD 512 GB, phù hợp để chơi game và chỉnh sửa video.",

    file: "20.jpg",
    kw: "lenovo-legion,gaming-laptop",
    nameEn: "Lenovo Legion Y7000 Gaming Laptop – Core i7, RTX 4060",
    nameJa: "Lenovo Legion Y7000 ゲーミングノートPC – Core i7、RTX 4060",
    descriptionEn: "The Lenovo Legion Y7000 gaming laptop features a 15.6-inch display, an Intel Core i7-13650HX processor, and a dedicated NVIDIA GeForce RTX 4060 GPU with 8 GB of graphics memory. It comes with 24 GB of RAM and a 512 GB SSD for gaming and video editing.",
    descriptionJa: "Lenovo Legion Y7000は、15.6インチディスプレイ、Intel Core i7-13650HXプロセッサー、ビデオメモリ8 GBのNVIDIA GeForce RTX 4060を搭載したゲーミングノートPCです。メモリは24 GB、SSDは512 GBで、ゲームや動画編集に適しています。"
   },
      { name: "Máy chơi game Sony PlayStation 5 Pro – SSD 2 TB",
    price: 23990000,
    category: "Điện tử",
    stock: 80,

    description: "Sony PlayStation 5 Pro có SSD 2 TB và đi kèm một tay cầm không dây DualSense. Máy hỗ trợ đồ họa 4K và hiệu ứng dò tia nâng cao trong các trò chơi tương thích. Đây là phiên bản kỹ thuật số, tải trò chơi từ PlayStation Store. Ổ đĩa tương thích được bán riêng.",

    file: "21.jpg",
    kw: "sony,playstation,ps5-pro",
    nameEn: "Sony PlayStation 5 Pro Console – 2 TB SSD",
    nameJa: "Sony PlayStation 5 Pro 本体 – SSD 2 TB",
    descriptionEn: "The Sony PlayStation 5 Pro features a 2 TB SSD and includes one DualSense wireless controller. It supports 4K visuals and advanced ray tracing in compatible games. This digital console downloads games from PlayStation Store. A compatible disc drive is sold separately.",
    descriptionJa: "Sony PlayStation 5 Proは2 TBのSSDを搭載し、DualSenseワイヤレスコントローラーが1台付属します。対応ゲームでは4K映像と高度なレイトレーシングを利用できます。デジタル版の本体で、ゲームはPlayStation Storeからダウンロードします。対応ディスクドライブは別売りです。"
   },

      { name: "Bộ PC gaming Core i5, RTX 4060 – Kèm màn hình 27 inch QHD 165 Hz",
    price: 26990000,
    category: "Điện tử",
    stock: 80,

    description: "Bộ PC gaming gồm thùng máy với Intel Core i5-14400F, NVIDIA GeForce RTX 4060 8 GB, RAM 16 GB và SSD 1 TB. Bộ sản phẩm đi kèm màn hình 27 inch QHD (2560 × 1440) với tần số quét tối đa 165 Hz, bàn phím và chuột có dây.",

    file: "22.jpg",
    kw: "gaming,pc,setup",
    nameEn: "Core i5 RTX 4060 Gaming PC Bundle – Includes 27-Inch QHD 165 Hz Monitor",
    nameJa: "ゲーミングPCセット Core i5・RTX 4060 – 27インチQHD 165 Hzモニター付き",
    descriptionEn: "This gaming PC bundle includes a desktop with an Intel Core i5-14400F, an NVIDIA GeForce RTX 4060 with 8 GB of graphics memory, 16 GB of RAM, and a 1 TB SSD. It also includes a 27-inch QHD (2560 × 1440) monitor with a refresh rate of up to 165 Hz, a wired keyboard, and a wired mouse.",
    descriptionJa: "Intel Core i5-14400F、NVIDIA GeForce RTX 4060（ビデオメモリ8 GB）、メモリ16 GB、SSD 1 TBを搭載したゲーミングデスクトップPCのセットです。最大165 Hz対応の27インチQHD（2560 × 1440）モニター、有線キーボード、有線マウスが付属します。"
   },
];

  const preview = typeof process !== "undefined" && process.argv.includes("--preview");

  async function request(path, method = "GET", body) {
    const options = body === undefined ? { method } : {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    };
    const response = await fetch(BASE + "/" + path, options);
    if (!response.ok) throw new Error(method + " " + path + " trả về HTTP " + response.status);
    if (method === "GET") {
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error(path + " không trả về danh sách hợp lệ.");
      return data;
    }
  }

  const backup = {
    categories: await request("categories"),
    products: await request("products"),
  };

  const sharedBookDetails = {
    brand: "CHIROLU",
    versionType: "Phiên bản thông thường",
    versionTypeEn: "Standard edition",
    versionTypeJa: "通常版",
    origin: "Ngoài nước",
    originEn: "Imported",
    originJa: "輸入品",
    language: "Tiếng Nhật",
    languageEn: "Japanese",
    languageJa: "日本語",
    coverType: "Bìa mềm",
    coverTypeEn: "Paperback",
    coverTypeJa: "ソフトカバー",
    publisher: "CHIROLU",
    shipsFrom: "Nhật Bản",
    shipsFromEn: "Japan",
    shipsFromJa: "日本",
  };

  const productDetailsByFile = {
    "3.jpg": {
      brand: "Nhiều thương hiệu",
      brandEn: "Multiple brands",
      brandJa: "複数のブランド",
    },
    "5.jpg": { brand: "YONEX" },
    "6.jpg": { brand: "Maruishi" },
    "7.jpg": { brand: "Rubik's" },
    "15.jpg": { brand: "CeraVe" },
    "16.jpg": { brand: "Decumar" },
    "17.jpg": {
      brand: "Microsoft",
      language: "Tiếng Nhật",
      languageEn: "Japanese",
      languageJa: "日本語",
      publicationYear: 2024,
    },
    "19.jpg": { brand: "Samsung" },
    "20.jpg": { brand: "Lenovo" },
    "21.jpg": { brand: "Sony" },
    "22.jpg": {
      brand: "Nhiều thương hiệu",
      brandEn: "Multiple brands",
      brandJa: "複数のブランド",
    },
    "23.jpg": { ...sharedBookDetails, publicationYear: 2015 },
    "24.jpg": { ...sharedBookDetails, publicationYear: 2016 },
    "25.jpg": { ...sharedBookDetails, publicationYear: 2016 },
    "26.jpg": { ...sharedBookDetails, publicationYear: 2017 },
    "27.jpg": { ...sharedBookDetails, publicationYear: 2018 },
    "28.jpg": { ...sharedBookDetails, publicationYear: 2019 },
  };

  const savedProducts = products.map(({ file, kw, ...fields }) => ({
    ...fields,
    ...productDetailsByFile[file],
    warehouse: fields.stock,
    priceUsd: round2(fields.price / USD_RATE),
    priceJpy: round2(fields.price / JPY_RATE),
    image: "/images/" + file,
  }));

  for (const product of savedProducts) {
    if (product.publicationYear === undefined) continue;
    const year = Number(product.publicationYear);
    if (!Number.isInteger(year) || year < 2000 || year > 2026) {
      throw new Error("Năm xuất bản không hợp lệ cho sản phẩm: " + product.name);
    }
  }

  function plan(path, current, saved) {
    const names = new Set();
    for (const item of current) {
      if (typeof item.name !== "string" || !item.name.trim() || item.id == null) {
        throw new Error(path + " có bản ghi thiếu tên hoặc ID. Dừng để tránh tạo trùng.");
      }
      if (names.has(item.name) && saved.some((record) => record.name === item.name)) {
        throw new Error(path + " có nhiều bản ghi tên " + item.name + ". Dừng để giữ đúng ID.");
      }
      names.add(item.name);
    }

    const byName = new Map(current.map((item) => [item.name, item]));
    return saved.flatMap((item) => {
      const existing = byName.get(item.name);
      if (!existing) return [{ path, method: "POST", body: item }];

      const itemWithCurrentStock = {
        ...item,
        warehouse:
          Number.isInteger(existing.stock) && existing.stock >= 0
            ? existing.stock
            : item.stock,
      };
      const changes = Object.fromEntries(
        Object.entries(itemWithCurrentStock).filter(([key, value]) => {
          if (key === "stock" && Number.isInteger(existing.stock) && existing.stock >= 0) return false;
          if (key === "image" && existing.image && !existing.image.startsWith("https://loremflickr.com/")) return false;
          return existing[key] !== value;
        }),
      );
      if (!Object.keys(changes).length) return [];
      return [{ path: path + "/" + encodeURIComponent(existing.id), method: "PATCH", body: changes }];
    });
  }

  const actions = [
    ...plan("categories", backup.categories, categories),
    ...plan("products", backup.products, savedProducts),
  ];
  const toCreate = actions.filter((action) => action.method === "POST").length;
  console.log("Thêm " + toCreate + " mục thiếu, cập nhật " + (actions.length - toCreate) + " mục hiện có.");
  if (preview || !actions.length) return;

  if (typeof process !== "undefined" && process.versions?.node) {
    const { writeFile } = await import("node:fs/promises");
    const filename = "mockapi-backup-" + Date.now() + ".json";
    await writeFile(filename, JSON.stringify(backup, null, 2), { flag: "wx" });
    console.log("Đã lưu bản sao trước khi cập nhật " + filename);
  } else {
    console.log("Bản sao dữ liệu trước khi cập nhật", backup);
  }

  for (const [index, action] of actions.entries()) {
    await request(action.path, action.method, action.body);
    console.log(index + 1 + "/" + actions.length + " " + action.method + " " + action.path);
  }
  console.log("Đã hoàn tất khôi phục danh mục và sản phẩm.");
})().catch((error) => {
  console.error(error);
  if (typeof process !== "undefined") process.exitCode = 1;
});
