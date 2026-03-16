(() => {
    'use strict';
    console.log('2026/03/08');

    kintone.events.on('app.record.index.show', async (event) => {
        if(event.viewId !== 5526820) {
            return event;
        }
kintone.showLoading('VISIBLE');
        const 元データ = [];
        const 初日 = dayjs('2017/01/01');
        const 最終日 = dayjs('2026/03/01');
        const 月数 = 最終日.diff(初日, 'month') + 1;
        const 年数 = 最終日.diff(dayjs('2010/1/1'), 'year') + 1;
        
        let counter = 0;

        for(let i = 0; i < 月数; i++) {
            let temp = {};
            temp.年月 =  初日.add(i, 'month').format('YYYY/MM');
            temp.初診2009以前 = 0;
            for(let j = 0; j < 年数; j++) {
                temp[`初診${dayjs('2010/1/1').add(j, 'year').format('YYYY')}`] = 0;
            }
            元データ.push(temp);
        }
        const kintoneClient = new KintoneRestAPIClient();
        
        console.log(dayjs().toString());
        const 患者リスト = await kintoneClient.record.getAllRecords({
            app: 81,
            fields: ['診察券番号', '病院', '初診日'],
            //orderBy: "患者名カナ",
            //condition: `病院 in ("春日THREE歯科・矯正歯科")`
        });
        console.log(dayjs().toString());
        const 診察履歴全部 = await kintoneClient.record.getAllRecords({
            app: 83,
            fields: ['診察券番号', '病院', '自費', '保険', '来院日'],
            //condition: `病院 = "春日THREE歯科・矯正歯科"`
            //condition: `診察券番号 = "${患者.診察券番号.value}" and 病院 = "${患者.病院.value}"`
        });
        console.log(dayjs().toString());


        //for(const 患者 of 患者リスト) {
        const 真綾 = 患者リスト.slice(0, 1);
        for(const 患者 of 患者リスト) {
            const 初診の年 = dayjs(患者.初診日.value).format('YYYY');
            if(counter % 1000 == 0) {
                console.log(counter);
            }
            counter++;
            const 診察履歴 = 診察履歴全部.filter(e => e.診察券番号.value == 患者.診察券番号.value && e.病院.value == 患者.病院.value);
            for(const 診察 of 診察履歴) {
                const 診察年月 = dayjs(診察.来院日.value).format('YYYY/MM');
                let a = 元データ.filter(e => e.年月 == 診察年月);
                const b = 初診の年 >= 2010 ? `初診${初診の年}` : '初診2009以前';
                a[0][b] += Number(診察.自費.value) + Number(診察.保険.value);
            }
        }
        console.log(元データ.length)
        console.log(dayjs().toString());
        debugger;

        const make_chart_doctor_自費 = (all_data) => {

            let parsing = [];
            let datasets = [];

            for(const a in 元データ[0]) {
                if(a == '年月')
                    continue;

                parsing.push({xAxisKey: '年月', yAxisKey: a});
                datasets.push({data: all_data, fill: true, label: a});
            }
            debugger;

            return new Chart(
                document.getElementById('ミルフィーユ'),
                {
            type: 'line',
            data: {
                datasets
                },
                options: {
                    parsing,
                    scales: {
                        y: {
                            stacked: true,
                        },
                        x: {
                        }

                    },
                    layout: {
                        padding: 100
                    }
            
                }
        });
        }
        kintone.showLoading('HIDDEN');
        const chart自費セカンド = make_chart_doctor_自費(元データ);


        return event;

        let 歯科医師一覧 = [];
        for(const 歯科医師 of 歯科医師マスター.records) {
            歯科医師一覧.push({
                label: 歯科医師.氏名.value,
                value: 歯科医師.氏名.value,
            });
        }
        const 歯科医師マスターdropdown = new Kuc.Dropdown({
            items: 歯科医師一覧
        });

        const 衛生士マスター = await kintoneClient.record.getRecords({
            app: 7,
            query: '目標管理対象 = 1 order by 番号 asc'
        });
        let 衛生士一覧 = [];
        for(const 衛生士 of 衛生士マスター.records) {
            衛生士一覧.push({
                label: 衛生士.氏名.value,
                value: 衛生士.氏名.value,
            });
        }
        const 衛生士マスターdropdown = new Kuc.Dropdown({
            items: 衛生士一覧
        });

        let 氏名;
        let isDR;
        document.getElementById('list_doctor').appendChild(歯科医師マスターdropdown);
        歯科医師マスターdropdown.addEventListener('change', event => {
            氏名 = event.detail.value;
            isDR = true;
        });
        document.getElementById('list_dh').appendChild(衛生士マスターdropdown);
        衛生士マスターdropdown.addEventListener('change', event => {
            氏名 = event.detail.value;
            isDR = false;
        });


        document.getElementById('search_doctor').onclick = async () => {
            try {
                doctor(氏名);
            }
            catch(err) {
                console.log(err)
            }
        }        

        document.getElementById('search_dh').onclick = async () => {
            try {
                dh(氏名);
            }
            catch(err) {
                console.log(err)
            }
        }        

    });
})();