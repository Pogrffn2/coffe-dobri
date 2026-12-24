<?php
namespace Database\Seeders;
use Illuminate\Database\Seeder;use App\Models\{Event,Faq,Gallery,Menu,Setting,User};use Illuminate\Support\Facades\Hash;
class DatabaseSeeder extends Seeder { public function run(): void {
 $events=['Трапеза после венчания','Крестины','Поминальная трапеза','Свадебный банкет','Годовщина свадьбы','День рождения или юбилей','Именины','Семейный обед','Приходская встреча','Другое событие'];
 foreach($events as $i=>$title)Event::updateOrCreate(['title'=>$title],['slug'=>\Illuminate\Support\Str::slug($title), 'description'=>null,'is_active'=>true,'sort_order'=>$i]);
 foreach([['Банкетное','banket','Меню для семейных торжеств и праздничных трапез.'],['Постное','postnoe','Постное меню. Состав и доступность уточняются у кафе.'],['Поминальное','pominalnoe','Меню для поминальной трапезы. Состав уточняется у кафе.']] as $i=>$m)Menu::updateOrCreate(['slug'=>$m[1]],['name'=>$m[0],'description'=>$m[2],'price_per_person'=>null,'sort_order'=>$i,'is_active'=>true]);
 $gallery=[
 ['Зал кафе','Интерьер кафе. Фото с официального сайта.','https://msdm.ru/upload/dev2fun.imagecompress/webp/iblock/2a8/5m5ft626q2ge9757dlem0vsw4nfq3utc.webp'],
 ['Вход в кафе','Входная группа кафе. Фото с официального сайта.','https://msdm.ru/upload/iblock/3cd/kcstuxq8eh50i4xam7roij746p27hdjf.webp'],
 ['Интерьер','Фото кафе с официального сайта.','https://msdm.ru/upload/dev2fun.imagecompress/webp/iblock/919/yxiy194s2dmf9hf9wkddksmodeb2v4ye.webp'],
 ['Интерьер кафе','Фото кафе с официального сайта.','https://msdm.ru/upload/dev2fun.imagecompress/webp/iblock/9a8/t1ct4fmm1zgtywz1q8brprpz9kbn0hwf.webp'],
 ['Зал для встреч','Фото кафе с официального сайта.','https://msdm.ru/upload/dev2fun.imagecompress/webp/iblock/4a2/2mo9bt872v58o2xwqazwlf8jzit78sac.webp']
 ]; foreach($gallery as $i=>$g)Gallery::updateOrCreate(['image'=>$g[2]],['title'=>$g[0],'caption'=>$g[1],'sort_order'=>$i,'is_active'=>true]);
 $faqs=[
 ['Как узнать, свободна ли нужная дата?','Оставьте заявку на сайте или позвоните в кафе. Менеджер уточнит свободные даты и условия проведения трапезы.'],
 ['Можно ли приехать и посмотреть зал?','Возможность и время посещения согласуйте с сотрудниками кафе по телефону +7 925 374-40-69.'],
 ['Есть ли постное меню?','На сайте предусмотрен раздел постного меню. Актуальный состав блюд и возможность заказа уточняйте у кафе.'],
 ['Можно ли принести свой торт?','Условия по собственным десертам необходимо заранее согласовать с менеджером кафе.'],
 ['Как пройти к кафе?','Кафе находится напротив часовни святого благоверного князя Даниила. От метро «Тульская» ориентируйтесь на часовню, затем пройдите вдоль сада и перейдите дорогу к кафе.'],
 ['Сколько гостей можно разместить?','Количество гостей и подходящую схему рассадки менеджер подтвердит после уточнения даты и формата мероприятия.'],
 ];foreach($faqs as $i=>$f)Faq::updateOrCreate(['question'=>$f[0]],['answer'=>$f[1],'sort_order'=>$i,'is_active'=>true]);
 $settings=[
 'phone'=>['+7 925 374-40-69','Телефон кафе'], 'hours'=>['Ежедневно, 08:00–19:00','Часы работы'], 'location'=>['Москва, напротив часовни святого благоверного князя Даниила','Как найти кафе'],
 'map_url'=>['https://yandex.ru/maps/?text=кафе%20Доброты%20Даниловский%20Вал%2010%20Москва','Ссылка на карту'],
 'official_url'=>['https://msdm.ru/cafe-dobro/','Официальная страница'], 'menu_pdf_url'=>['https://msdm.ru/upload/iblock/39e/43h003aybgvre42vj4berxzq6j41p64d.pdf','PDF меню'],
 'policy_url'=>['https://msdm.ru/politika-obrabotki-personalnyh-dannyh/','Политика персональных данных'],
 'hero_image'=>['https://msdm.ru/upload/dev2fun.imagecompress/webp/iblock/2a8/5m5ft626q2ge9757dlem0vsw4nfq3utc.webp','Фото на первом экране'],
 'hall_capacity'=>['Уточняется у менеджера','Вместимость зала (подтвердить)'], 'rental_duration'=>['Уточняется у менеджера','Продолжительность аренды (подтвердить)'], 'included'=>['Уточняется у менеджера','Что входит в стоимость (подтвердить)'], 'prepayment_cancellation'=>['Уточняется у менеджера','Предоплата и отмена (подтвердить)'], 'rental_terms'=>['Уточняются у менеджера','Общие условия аренды (подтвердить)'], 'amenities'=>['Уточняются у менеджера','Удобства и оснащение (подтвердить)'],
 ];foreach($settings as $k=>$v)Setting::updateOrCreate(['key'=>$k],['value'=>$v[0],'label'=>$v[1]]);
 $email=env('ADMIN_EMAIL');$password=env('ADMIN_PASSWORD');if($email&&$password){User::updateOrCreate(['email'=>$email],['name'=>env('ADMIN_NAME','Администратор'),'password'=>Hash::make($password),'is_admin'=>true]);}
 } }
