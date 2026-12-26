import { secondErrors } from './second-errors'
import { make } from './question'
import { lesson } from './lessons'
const fill = `0|The @ requires ___ planning.|project,expedition,renovation|careful,carefully,care,carefulness|Adjektiva menerangkan planning.|Adverb menerangkan tindakan.|Ini nomina atau verba.|Nomina abstrak tidak menyatakan sifat planning.
1|The @ near the stairs ___ at noon every day.|shop,cafe,gallery|closes,closing,close,to close|Subjek tunggal membutuhkan predikat present berakhiran s.|Participle tanpa be.|Bentuk jamak mengikuti stairs secara keliru.|Infinitif bukan predikat.
2|After the storm the @ seemed ___.|bridge,dock,roof|unsafe,unsafely,danger,endanger|Seemed menghubungkan subjek dengan sifatnya.|Adverb tidak melengkapi seem di sini.|Nomina tunggal ini perlu artikel.|Verba dasar tidak mengikuti seemed langsung.
3|The @ that arrived last night ___ in storage now.|package,statue,piano|is,being,be,which is|Klausa utama membutuhkan is setelah klausa relatif.|Participle tanpa auxiliary.|Be belum dikonjugasikan.|Klausa relatif kedua menyisakan kalimat tanpa induk.
4|Before ___ the @, Maya checked the address.|letter,parcel,invitation|sending,sent,sends,to send|Before sebagai preposisi menerima gerund.|Bentuk pasif tidak cocok dengan objek langsung.|Verba finit ini tidak punya subjek.|To infinitive tidak mengikuti before.
5|Each of the @ ___ a different label.|bottles,folders,boxes|has,have,having,are having|Each mengendalikan verba tunggal.|Ini untuk subjek jamak.|Participle tidak berdiri sebagai predikat.|Are tidak cocok dengan each.
6|Last year the council ___ a new @.|library,clinic,theater|opened,opens,has opened,opening|Last year menandai masa lalu yang selesai.|Simple present tidak cocok.|Present perfect tidak memakai waktu lampau definit ini.|Tidak ada predikat finit.
7|Why did the @ ___ so early?|train,bus,ferry|leave,left,leaves,leaving|Did membawa tense sehingga leave tetap dasar.|Tense lampau ditandai dua kali.|Akhiran s tidak diperlukan.|Progresif memerlukan be.
8|All visitors must ___ their @ at the gate.|tickets,passes,badges|show,to show,showing,showed|Must diikuti bentuk dasar.|Must tidak menerima to.|Gerund tidak langsung mengikuti modal.|Bentuk lampau tidak mengikuti modal.
9|The @ was ___ by a local artist.|mural,portrait,landscape|painted,paint,painting,paints|Was dan pelaku setelah by menandakan pasif.|Perlu past participle.|Progresif aktif membuat benda menjadi pelukis.|Dua verba finit bertumpuk.
10|The team decided ___ the @ again.|sample,device,engine|to test,testing,tested,tests|Decide memilih to infinitive.|Gerund cocok setelah avoid.|Bentuk lampau kedua tanpa penghubung.|Verba finit kedua tanpa penghubung.
11|The @ ___ in the attic belonged to my uncle.|photograph,violin,diary|found,finding,was found,finds|Benda ditemukan sehingga perlu past participle sebagai pewatas.|Benda bukan pelaku pencarian.|Sudah ada predikat belonged.|Dua predikat tanpa penghubung.
12|___ the @ was expensive, the laboratory bought it.|microscope,scanner,printer|Although,Despite,Because of,In spite of|Konsesi dengan klausa lengkap membutuhkan although.|Despite menerima frasa nomina.|Because of menerima nomina dan memberi sebab.|In spite of tidak langsung diikuti klausa finit.
13|The @ was closed, ___ we took a longer route.|road,tunnel,footpath|so,or,yet,unless|Jalan memutar merupakan akibat penutupan.|Or memberi pilihan.|Yet menandakan kontras yang tidak sesuai.|Unless menyatakan syarat pengecualian.
14|The @ was delayed ___ heavy rain.|flight,match,ceremony|because of,because,although,while|Heavy rain adalah frasa nomina penyebab.|Because butuh klausa.|Although butuh klausa konsesif.|While mengawali klausa waktu atau kontras.
15|The @ ___ works upstairs speaks Spanish.|editor,architect,chemist|who,whom,whose,which|Orang ini menjadi subjek works.|Whom untuk objek.|Whose perlu nomina setelahnya di sini.|Which untuk benda.
16|When the @ ___ tomorrow, we will begin.|director,instructor,speaker|arrives,will arrive,arriving,arrive|Klausa waktu masa depan memakai present.|Will cukup di klausa induk.|Tidak ada verba finit.|Subjek tunggal membutuhkan s.
17|Nobody knows where ___ kept.|maps,keys,files|the @ are,are the @,is the @,the @ be|Urutan noun clause adalah subjek lalu are.|Inversi pertanyaan langsung.|Inversi pertanyaan langsung.|Be perlu dikonjugasikan.
18|The @ ___ last summer now serves as a museum.|house,castle,mill|restored,was restored,restores,restoring|Restored meringkas which was restored.|Bertabrakan dengan serves.|Kelebihan predikat finit.|Bangunan menerima tindakan.
19|Rarely ___ such a detailed @.|report,analysis,proposal|have we seen,we have seen,we saw,have seen we|Rarely di awal memicu inversi auxiliary dan subjek.|Urutan normal tidak berlaku.|Tidak terjadi inversi.|Subjek harus berada tepat sesudah have.
20|The course covers reading, writing, and ___.|poems,essays,stories|editing @,to edit @,edit @,edited @|Editing sejajar dengan dua gerund.|Infinitif memutus paralelisme.|Verba dasar tidak sejajar.|Participle lampau membentuk frasa benda berbeda.
21|The @ celebrated its first ___.|club,association,company|achievement,achieve,achievable,successfully|First di sini memerlukan inti nomina.|Ini verba.|Ini adjektiva.|Ini adverb.
22|The teacher divided the @ between Leo and ___.|cards,books,pencils|me,I,my,mine|Between memerlukan pronomina objek.|I merupakan subjek.|My membutuhkan nomina.|Mine menyatakan kepemilikan.
23|The @ lasted for ___ hour.|lecture,meeting,concert|an,a,many,several|Hour diawali bunyi vokal karena h senyap.|A dipakai untuk bunyi konsonan.|Many perlu bentuk jamak.|Several juga perlu jamak.
24|There is very ___ @ left in the container.|water,sand,oil|little,few,many,several|Nomina massa memakai little.|Few untuk jamak terhitung.|Many untuk jamak terhitung.|Several untuk jamak terhitung.
25|This @ is ___ than the original.|model,design,version|simpler,simplest,more simpler,as simple|Than menandai komparatif.|Superlatif tidak diikuti than.|Penanda komparatif ganda.|As simple berpasangan dengan as.
26|The assistant measured the @ ___.|distance,width,depth|accurately,accurate,accuracy,more accurate|Adverb menjelaskan cara mengukur.|Adjektiva tidak menerangkan measured.|Nomina tidak menyatakan cara.|Ini adjektiva komparatif.
27|The success of the @ depends ___ public support.|campaign,festival,program|on,at,for,of|Kolokasi bakunya depend on.|At biasanya menandai titik.|For tidak melengkapi depend.|Of tidak melengkapi depend.
28|The @ will ___ to its original location.|collection,exhibition,archive|return,return back,return again back,returning|Return sudah memuat arti kembali.|Back berlebihan.|Again dan back berlebihan.|Will membutuhkan bentuk dasar.
29|Beneath the @ ___ a small pool of water.|platform,staircase,window|lies,lying,to lie,lie|Subjek setelah verba adalah a small pool.|Tidak ada predikat finit.|Infinitif tidak menjadi predikat.|Lie untuk jamak.
30|The @ was extremely ___.|experiment,debate,discussion|useful,use,usefully,usefulness|Extremely menguatkan adjektiva pelengkap.|Use bukan sifat.|Adverb tidak melengkapi was di sini.|Nomina tidak dimodifikasi extremely.
31|The @ wearing a red hat ___ the race yesterday.|runner,cyclist,athlete|won,winning,to win,has won|Wearing hanya pewatas. Yesterday membutuhkan simple past.|Dua participle tanpa predikat.|Infinitif tidak membentuk klausa lengkap.|Present perfect bertentangan dengan yesterday.
32|The list of @ ___ on the desk.|names,prices,dates|is,are,were,be|Inti subjeknya list.|Are mengikuti objek preposisi secara keliru.|Were juga jamak di sini.|Be belum finit.
33|To save time, the @ ___ the hardest question first yesterday.|candidate,student,applicant|skipped,skips,skipping,skip|Cari yesterday lebih dahulu untuk memilih past.|Ini present.|Participle tanpa auxiliary.|Bentuk dasar bukan simple past.
5|Neither of the @ ___ open on Sundays.|stores,banks,offices|is,are being,be,have been|Neither secara formal tunggal dalam pola ini.|Progresif tidak menyatakan jadwal tetap.|Be belum finit.|Present perfect jamak tidak cocok.
9|The @ must be ___ before use.|filter,lens,brush|cleaned,to clean,cleaning,cleans|Pasif modal memakai be dan past participle.|To infinitive tidak melengkapi pasif ini.|Cleaning memberi makna aktif.|Bentuk finit tidak mengikuti be.
10|The @ avoided ___ during the interview.|singer,writer,coach|smoking,to smoke,smoke,smoked|Avoid diikuti gerund.|To infinitive tidak cocok.|Bentuk dasar tidak mengikuti avoided.|Bentuk lampau ganda.
19|Only then ___ the missing @.|receipt,document,painting|did we find,we found,we did find,did we found|Only then memicu inversi dengan did.|Inversi hilang.|Did masih berada setelah subjek.|Setelah did gunakan find.
20|The @ was both inexpensive and ___.|lamp,chair,table|durable,durability,durably,to last|Adjektiva sejajar dengan inexpensive.|Ini nomina.|Ini adverb.|Ini infinitif.
6|By the time the @ arrived, the show ___ already ended.|family,group,couple|had,has,is,will|Peristiwa lebih dahulu dalam masa lampau memakai past perfect.|Has membentuk present perfect.|Is tidak membentuk past perfect.|Will membutuhkan bentuk dasar.`
const errors = `5|The @/near the lake/are/home to many birds.|forest,marsh,island|2|is
6|The @/arrives/at the station/yesterday.|train,bus,coach|1|arrived
7|Why/did/the @/left early?|visitor,pilot,driver|3|leave early
8|The @/can speaks/three languages/fluently.|guide,manager,captain|1|can speak
9|The @/was/build/by volunteers.|bridge,shelter,cabin|2|built
10|The @/enjoys/to swim/in the lake.|boy,girl,child|2|swimming
11|The news/was very/excited/for the @.|team,staff,family|2|exciting
14|Because of/it rained,/the @/was canceled.|picnic,parade,game|0|Because
15|The @/whom/teaches here/is a poet.|man,woman,professor|1|who
17|We/know/where/does the @ live.|artist,musician,author|3|the @ lives
18|The @/was written/in May/won a prize.|novel,poem,essay|1|written
19|Never/we have seen/such/a tall @.|tower,tree,building|1|have we seen
20|The @/likes hiking,/cycling,/and to swim.|actor,farmer,student|3|and swimming
21|Their/survive/depends on/the @.|rainfall,harvest,river|1|survival
22|The @/gave/the tickets/to we.|clerk,agent,host|3|to us
23|A/anxious @/waited/outside.|patient,parent,candidate|0|An
24|Many information/about the @/is available/online.|park,school,city|0|Much information
25|This @/is/more cheaper/than mine.|laptop,radio,camera|2|cheaper
26|The @/spoke/very/soft.|lawyer,doctor,nurse|3|softly
27|The @/is interested/on/ancient history.|writer,scholar,teacher|2|in
28|Although/the @ was tired,/but she/kept working.|dancer,chef,reporter|2|she
32|The cost/of these @/have risen/sharply.|supplies,materials,services|2|has risen
0|A carefully/study/of the @/revealed a flaw.|chart,model,plan|0|A careful
4|After/completed/the @,/we went home.|assignment,project,task|1|completing
16|When/the @ will arrive,/we will/start work.|engineer,surveyor,consultant|1|the @ arrives`
export const grammarBank = [0, 1, 2].flatMap((form) => {
  const items = fill
    .split('\n')
    .filter((_, i) => !form || (form === 1 ? i < 15 : i >= 15 && i < 30))
    .map((row, i) => {
      const [skill, text, words, opts, r, ...wrong] = row.split('|')
      const replace = (s: string) => s.replace('@', words.split(',')[form])
      return make(form, 1, i, +skill, replace(text), opts.split(',').map(replace), r, wrong)
    })
  const variants = form === 2 ? secondErrors : errors
  return items.concat(
    variants.split('\n').map((row, i) => {
      const parts = row.split('|')
      const [skill, s, words] = parts
      const [key, fix] = parts.slice(-2)
      const replace = (v: string) => v.replace('@', words.split(',')[form])
      const segments = replace(s).split('/')
      const rule = lesson('1-' + skill).rule
      const corrected = segments.map((x, j) => (j === +key ? replace(fix) : x))
      const reasons = segments.map((x, j) =>
        j === +key
          ? 'Ganti dengan “' + replace(fix) + '”. ' + rule
          : '“' + x + '” tetap sesuai dalam kalimat “' + corrected.join(' ') + '”',
      )
      return {
        ...make(form, 1, i + 40, +skill, 'Which underlined part must be changed?', segments, '', [], { segments }),
        key: +key,
        why: reasons,
      }
    }),
  )
})
