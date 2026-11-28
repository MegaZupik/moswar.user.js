// ==UserScript==
// @name           Moswar крутой
// @author         Магнус
// @namespace      Империум человечества
// @version        11.9
// @description    лучшатора для мосвара
// @include        https://*.moswar.ru*
// @include        https://*.moswar.net*
// @include        https://*.moswar.mail.ru*
// @match          https://www.moswar.ru/*
// @match          https://*.moswar.net/*
// @grant        none
// ==/UserScript==
// @downloadURL https://github.com/MegaZupik/moswar.user.js/raw/refs/heads/main/moswar.user.js
// @updateURL https://github.com/MegaZupik/moswar.user.js/raw/refs/heads/main/moswar.user.js


//скрипт на прохождение и сброс рейдов 
(function () {
    'use strict';

    const BUTTON_ID = 'mw-dungeon-autoplay-btn';
    const STORAGE_KEY = 'mw-dungeon-autoplay-position';

function isDungeonPage() {
    return /^\/dungeon(?:\/|$)/i.test(location.pathname);
}

    function getPosition() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
                left: 20,
                top: 200
            };
        } catch (e) {
            return { left: 20, top: 200 };
        }
    }

    function savePosition(left, top) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ left, top }));
    }

    function startAutomation() {
        if (!isDungeonPage()) return;

        if (window.__mwDungeonAutoplayStarted) {
            alert('Автопрохождение уже запущено!');
            return;
        }

        window.__mwDungeonAutoplayStarted = true;

        try {
            (0, eval)(`
               // Конфигурация таймингов (в миллисекундах)
var CONFIG = {
    MAIN_LOOP_INTERVAL: 200, // Интервал основного цикла mainMoveLoop
    FIGHT_STEP_DELAY: 3000,  // Задержка перед выполнением шага в бою
    GROUP_FIGHT_INTERVAL: 7000, // Интервал для групповых боев
    ROOM_TRANSITION_DELAY: 100, // Задержка при переходе между комнатами
    HEAL_CHECK_DELAY: 800,     // Задержка для проверки здоровья
    OBJECT_USE_DELAY: 3000,    // Задержка для использования объектов
    EXIT_DELAY: 6000,          // Задержка перед выходом из подземелья
    GROUP_FIGHT_START_DELAY: 10000 // Задержка перед началом группового боя
};

// Минимальный уровень здоровья для лечения
var MIN_HEALTH_PERCENT = 50;

// Флаги для отслеживания состояния
var FLAGS = {
    VISITED_ROOM_17: false,        // Был в комнате 17
    VISITED_ROOM_35: false,        // Был в комнате 35
    VISITED_BURGER: false,         // Был в бургере (room-9)
    VISITED_AMERICA: false,        // Был в Америке (room-10)
    VISITED_METRO: false,          // Был в метроже (room-7)
    VISITED_GEY: false,            // Был в геях (room-8)
    REACHED_GEY: false,            // Дошел до геев (room-24)
    USE_BANKA: true,              // Использовать банку
    EXIT_DUNGEON: false,           // Выход из подземелья
    USE_SHIP: false,               // Использовать корабль
    USE_BEAR: false,               // Использовать медведя
    GO_TO_METRO: false,            // Ходить в метрожу
    GO_TO_GEY: false,              // Ходить в геи
    GO_TO_GEY1: false,     // Дополнительный флаг для геев
    USE_SUSHKI: true,             // Использовать сушки
    USE_BLIN: true,               // Использовать блины
    USE_GREN: true,               // Использовать гранаты
    USE_DINO: false,               // Использовать динозавра
    USE_DINO_BLOOD: false,         // Использовать кровь динозавра
    USE_COOKIE: true,             // Использовать печенье
    FIGHT_GRENA_BOSS: true,       // Бой с боссом гранат
    FIGHT_GRENA_BOSS_GEY: true,   // Бой с боссом в геях
    USE_BLAST: false,              // Использовать взрыв
    SAVE_POINT_1: true            // Сохранение в точке 1
};

// Функция для проверки одиночного боя
function checkSingleFight() {
    if ($("#controls-forward").length > 0) {
        fightForward();
        setTimeout(function(){ AngryAjax.goToUrl("/dungeon/inside/", event); }, 25);
    }
}

// Проверка здоровья и лечение, если ниже минимального
function checkMyHealth() {
    if ($('.my-line').find(".percent").length > 0) {
        if ($('.my-line').find(".percent").css("width").slice(0, -2) * 1 < MIN_HEALTH_PERCENT) {
            Dungeon.heal();
        }
    }
}

// Полное восстановление здоровья
function HealMe() {
    if ($('.my-line').find(".percent").length > 0) {
        if ($('.my-line').find(".percent").css("width").slice(0, -2) * 1 < 100) {
            Dungeon.heal();
        }
    }
}

// Бой с групповым боссом
function listGroupBossFight() {
    try {
        if ($("div.result").length != 1 && $('.radio-attack').filter(':first').length > 0) {
            setTimeout(function() {
                var liNo = Number($(".current").html());
                if (liNo > 2 && liNo <= 5 && FLAGS.USE_DINO_BLOOD) {
                    $("#useabl--313").trigger('click');
                    $("#useabl--314").trigger('click');
                } else {
                    $('.radio-attack').filter(':first').prop('checked', true);
                }
                groupFightMakeStep();
            }, CONFIG.FIGHT_STEP_DELAY);
            setTimeout(listGroupBossFight, CONFIG.GROUP_FIGHT_INTERVAL);
        } else {
            setTimeout(function(){ AngryAjax.goToUrl("/dungeon/inside/", event); }, 1000);
            timer1 = setInterval('mainMoveLoop()', CONFIG.MAIN_LOOP_INTERVAL);
        }
    } catch (e) {}
}

// Бой с Обамой
function listGroupObamaFight() {
    try {
        var liNo = Number($(".current").html());
        if ($("div.result").length != 1 && $('.radio-attack').filter(':first').length > 0) {
            if (liNo > 0 && liNo <= 1 && FLAGS.FIGHT_GRENA_BOSS) {
                jQuery('img[src*="obj/gifts2026/sept/food/cheese.png"]').parent().find("input[type=radio]").first().trigger('click');
                jQuery('img[src*="obj/8march3/fight_item/5.png"]').parent().find("input[type=radio]").first().trigger('click');
                jQuery('img[src*="obj/halloween/2017/9.png"]').parent().find("input[type=radio]").first().trigger('click');
                jQuery('img[src*="obj/halloween/2017/4.png"]').parent().find("input[type=radio]").first().trigger('click');
                jQuery('img[src*="obj/8march5/fight_item/4.png"]').parent().find("input[type=radio]").first().trigger('click');
                jQuery('img[src*="obj/8march5/fight_item/5.png"]').parent().find("input[type=radio]").first().trigger('click');
                jQuery('img[src*="obj/weapon46.png"]').parent().find("input[type=radio]").first().trigger('click');
                groupFightMakeStep();
            } else if (liNo < 5 && FLAGS.USE_DINO_BLOOD) {
                $("#useabl--313").trigger('click');
                groupFightMakeStep();
                if (liNo > 2 && liNo <= 5 && FLAGS.USE_DINO_BLOOD) {
                    $("#useabl--314").trigger('click');
                }
            } else {
                if (liNo == 9 && FLAGS.USE_SHIP) {
                    setTimeout(function() { $("#useabl-171").trigger('click'); groupFightMakeStep(); }, CONFIG.FIGHT_STEP_DELAY);
                } else if (liNo == 6 && FLAGS.USE_BEAR) {
                    setTimeout(function() { $("#useabl-3").trigger('click'); groupFightMakeStep(); }, CONFIG.FIGHT_STEP_DELAY);
                } else {
                    setTimeout(function() { $('.radio-attack').filter(':first').prop('checked', true); groupFightMakeStep(); }, CONFIG.FIGHT_STEP_DELAY);
                }
            }
            setTimeout(listGroupObamaFight, CONFIG.GROUP_FIGHT_INTERVAL);
        } else {
            setTimeout(function(){ AngryAjax.goToUrl("/dungeon/inside/", event); }, 1000);
            timer1 = setInterval('mainMoveLoop()', CONFIG.MAIN_LOOP_INTERVAL);
        }
    } catch (e) {}
}

// Бой в геях
function listGroupGeyFight() {
    try {
        var liNo = Number($(".current").html());
        if ($("div.result").length != 1 && $('.radio-attack').filter(':first').length > 0) {
            if (liNo > 0 && liNo <= 1 && FLAGS.FIGHT_GRENA_BOSS_GEY) {
                jQuery('img[src*="obj/fight_item/weapon89.png"]').parent().find("input[type=radio]").first().trigger('click');
                groupFightMakeStep();
            } else {
                if ((liNo > 5 && liNo < 8 || liNo > 10 && liNo < 13 || liNo > 15 && liNo < 18 || liNo > 20 && liNo < 23) && FLAGS.USE_BLAST) {
                    $('.list-users').find('.dead').remove();
                    setTimeout(function() { $('.radio-attack').filter(':last').prop('checked', true); groupFightMakeStep(); }, 1000);
                } else {
                    setTimeout(function() { $('.radio-attack').filter(':first').prop('checked', true); groupFightMakeStep(); }, 500);
                }
            }
            setTimeout(listGroupGeyFight, CONFIG.GROUP_FIGHT_INTERVAL);
        } else {
            setTimeout(function(){ AngryAjax.goToUrl("/dungeon/inside/", event); }, 1000);
            timer1 = setInterval('mainMoveLoop()', CONFIG.MAIN_LOOP_INTERVAL);
        }
    } catch (e) {}
}

// Обычный групповой бой
function listGroupFight() {
    try {
        var liNo = Number($(".current").html());
        if ($("div.result").length != 1 && $('.radio-attack').filter(':first').length > 0) {
            if (FLAGS.USE_DINO && liNo > 0) {
                $("#useabl--310").trigger('click');
            } else if ((liNo > 0 && liNo <= 1 && FLAGS.USE_GREN) || (liNo > 0 && liNo <= 1 && FLAGS.USE_SUSHKI)) {
                jQuery('img[src*="obj/gifts2026/sept/food/cheese.png"]').parent().find("input[type=radio]").first().trigger('click');
                jQuery('img[src*="obj/8march3/fight_item/5.png"]').parent().find("input[type=radio]").first().trigger('click');
                jQuery('img[src*="obj/halloween/2017/9.png"]').parent().find("input[type=radio]").first().trigger('click');
                jQuery('img[src*="obj/halloween/2017/4.png"]').parent().find("input[type=radio]").first().trigger('click');
                jQuery('img[src*="obj/8march5/fight_item/4.png"]').parent().find("input[type=radio]").first().trigger('click');
                jQuery('img[src*="obj/8march5/fight_item/5.png"]').parent().find("input[type=radio]").first().trigger('click');
                jQuery('img[src*="obj/weapon46.png"]').parent().find("input[type=radio]").first().trigger('click');
            }
            setTimeout(function() { groupFightMakeStep(); }, 500);
            setTimeout(listGroupFight, CONFIG.GROUP_FIGHT_INTERVAL);
        } else {
            setTimeout(function(){ AngryAjax.goToUrl("/dungeon/inside/", event); }, 500);
            timer1 = setInterval('mainMoveLoop()', CONFIG.MAIN_LOOP_INTERVAL);
        }
    } catch (e) {}
}

// Основной цикл перемещения по комнатам
function mainMoveLoop() {
    switch (DungeonViewer.roomCurrent) {
        case "room-41":
            checkSingleFight();
            DungeonViewer.tryToGoToRoom('room-1');
            break;
        case "room-1":
            checkSingleFight();
            setTimeout(function(){ if ($(".goto-room-4").length > 0) DungeonViewer.tryToGoToRoom('room-4'); }, CONFIG.ROOM_TRANSITION_DELAY);
            break;
        case "room-4":
            checkSingleFight();
            setTimeout(function(){ if ($(".goto-room-2").length > 0) DungeonViewer.tryToGoToRoom('room-2'); }, CONFIG.ROOM_TRANSITION_DELAY);
            clearInterval(timer1);
            setTimeout(function(){ listGroupFight(); }, 300);
            break;
        case "room-2":
            checkSingleFight();
            if (FLAGS.GO_TO_METRO && !FLAGS.VISITED_METRO) {
                setTimeout(function(){ if ($(".goto-room-3").length > 0) DungeonViewer.tryToGoToRoom('room-3'); }, CONFIG.ROOM_TRANSITION_DELAY);
            } else {
                setTimeout(function(){ if ($(".goto-room-13").length > 0) DungeonViewer.tryToGoToRoom('room-13'); }, CONFIG.ROOM_TRANSITION_DELAY);
            }
            break;
        case "room-3":
            checkSingleFight();
            if (FLAGS.GO_TO_METRO && !FLAGS.VISITED_METRO) {
                setTimeout(function(){ if ($(".goto-room-5").length > 0) DungeonViewer.tryToGoToRoom('room-5'); }, CONFIG.ROOM_TRANSITION_DELAY);
            } else {
                setTimeout(function(){ if ($(".goto-room-2").length > 0) DungeonViewer.tryToGoToRoom('room-2'); }, CONFIG.ROOM_TRANSITION_DELAY);
            }
            break;
        case "room-5":
            checkSingleFight();
            if (FLAGS.GO_TO_METRO && !FLAGS.VISITED_METRO) {
                setTimeout(function(){ if ($(".goto-room-11").length > 0) DungeonViewer.tryToGoToRoom('room-11'); }, CONFIG.ROOM_TRANSITION_DELAY);
            } else {
                setTimeout(function(){ if ($(".goto-room-3").length > 0) DungeonViewer.tryToGoToRoom('room-3'); }, CONFIG.ROOM_TRANSITION_DELAY);
            }
            break;
        case "room-11":
            checkSingleFight();
            if (FLAGS.GO_TO_METRO && !FLAGS.VISITED_METRO) {
                setTimeout(function(){ if ($(".goto-room-6").length > 0) DungeonViewer.tryToGoToRoom('room-6'); }, CONFIG.ROOM_TRANSITION_DELAY);
            } else {
                setTimeout(function(){ if ($(".goto-room-5").length > 0) DungeonViewer.tryToGoToRoom('room-5'); }, CONFIG.ROOM_TRANSITION_DELAY);
            }
            break;
        case "room-6":
            checkSingleFight();
            if (FLAGS.GO_TO_METRO && !FLAGS.VISITED_METRO) {
                setTimeout(function(){ if ($(".goto-room-46").length > 0) DungeonViewer.tryToGoToRoom('room-46'); }, CONFIG.ROOM_TRANSITION_DELAY);
            } else {
                setTimeout(function(){ if ($(".goto-room-11").length > 0) DungeonViewer.tryToGoToRoom('room-11'); }, CONFIG.ROOM_TRANSITION_DELAY);
            }
            break;
        case "room-46":
            checkSingleFight();
            if (FLAGS.GO_TO_METRO && !FLAGS.VISITED_METRO) {
                setTimeout(function(){ if ($(".goto-room-7").length > 0) DungeonViewer.tryToGoToRoom('room-7'); }, CONFIG.ROOM_TRANSITION_DELAY);
            } else {
                setTimeout(function(){ if ($(".goto-room-6").length > 0) DungeonViewer.tryToGoToRoom('room-6'); }, CONFIG.ROOM_TRANSITION_DELAY);
            }
            break;
        case "room-7":
            checkSingleFight();
            setTimeout(function(){ if ($('.my-line').length > 0) { checkMyHealth(); }}, CONFIG.HEAL_CHECK_DELAY);
            if (!FLAGS.VISITED_METRO) {
                FLAGS.VISITED_METRO = true;
                setTimeout(function(){ Dungeon.useObject(7, 3); }, CONFIG.OBJECT_USE_DELAY);
                clearInterval(timer1);
                setTimeout(function(){ listGroupObamaFight(); }, CONFIG.GROUP_FIGHT_START_DELAY);
            } else {
                setTimeout(function(){ Dungeon.useObject(7, 4); }, 2000);
                if (FLAGS.USE_SUSHKI) { setTimeout(function(){ Dungeon.useObject(7, 0); }, 4000); }
                setTimeout(function(){ if ($(".goto-room-46").length > 0) DungeonViewer.tryToGoToRoom('room-46'); }, 7000);
            }
            break;
        case "room-13":
            checkSingleFight();
            setTimeout(function(){ if ($(".goto-room-14").length > 0) DungeonViewer.tryToGoToRoom('room-14'); }, CONFIG.ROOM_TRANSITION_DELAY);
            break;
        case "room-14":
            checkSingleFight();
            setTimeout(function(){ if ($(".goto-room-15").length > 0) DungeonViewer.tryToGoToRoom('room-15'); }, CONFIG.ROOM_TRANSITION_DELAY);
            break;
        case "room-15":
            checkSingleFight();
            setTimeout(function(){ if ($(".goto-room-16").length > 0) DungeonViewer.tryToGoToRoom('room-16'); }, CONFIG.ROOM_TRANSITION_DELAY);
            clearInterval(timer1);
            setTimeout(function(){ listGroupFight(); }, 200);
            break;
        case "room-16":
            checkSingleFight();
            setTimeout(function(){ if ($(".goto-room-25").length > 0) DungeonViewer.tryToGoToRoom('room-25'); }, CONFIG.ROOM_TRANSITION_DELAY);
            break;
        case "room-25":
            checkSingleFight();
            if ((FLAGS.SAVE_POINT_1 && !FLAGS.VISITED_ROOM_17) || (FLAGS.GO_TO_GEY && !FLAGS.REACHED_GEY)) {
                setTimeout(function(){ if ($(".goto-room-17").length > 0) DungeonViewer.tryToGoToRoom('room-17'); }, CONFIG.ROOM_TRANSITION_DELAY);
            } else {
                setTimeout(function(){ if ($(".goto-room-26").length > 0) DungeonViewer.tryToGoToRoom('room-26'); }, CONFIG.ROOM_TRANSITION_DELAY);
            }
            break;
        case "room-17":
            checkSingleFight();
            if (FLAGS.SAVE_POINT_1) {
                FLAGS.VISITED_ROOM_17 = true;
                setTimeout(function(){ Dungeon.useObject(17, 0); }, 200);
            }
            if (FLAGS.GO_TO_GEY && !FLAGS.REACHED_GEY) {
                setTimeout(function(){ if ($(".goto-room-18").length > 0) DungeonViewer.tryToGoToRoom('room-18'); }, 300);
            } else {
                setTimeout(function(){ if ($(".goto-room-25").length > 0) DungeonViewer.tryToGoToRoom('room-25'); }, 300);
            }
            break;
        case "room-18":
            checkSingleFight();
            if (FLAGS.GO_TO_GEY && !FLAGS.REACHED_GEY) {
                setTimeout(function(){ if ($(".goto-room-19").length > 0) DungeonViewer.tryToGoToRoom('room-19'); }, CONFIG.ROOM_TRANSITION_DELAY);
            } else {
                setTimeout(function(){ if ($(".goto-room-17").length > 0) DungeonViewer.tryToGoToRoom('room-17'); }, CONFIG.ROOM_TRANSITION_DELAY);
            }
            break;
        case "room-19":
            checkSingleFight();
            if (FLAGS.GO_TO_GEY && !FLAGS.REACHED_GEY) {
                setTimeout(function(){ if ($(".goto-room-20").length > 0) DungeonViewer.tryToGoToRoom('room-20'); }, CONFIG.ROOM_TRANSITION_DELAY);
            } else {
                setTimeout(function(){ if ($(".goto-room-18").length > 0) DungeonViewer.tryToGoToRoom('room-18'); }, CONFIG.ROOM_TRANSITION_DELAY);
            }
            break;
        case "room-20":
            checkSingleFight();
            if (FLAGS.GO_TO_GEY && !FLAGS.REACHED_GEY) {
                setTimeout(function(){ if ($(".goto-room-22").length > 0) DungeonViewer.tryToGoToRoom('room-22'); }, CONFIG.ROOM_TRANSITION_DELAY);
            } else {
                setTimeout(function(){ if ($(".goto-room-19").length > 0) DungeonViewer.tryToGoToRoom('room-19'); }, CONFIG.ROOM_TRANSITION_DELAY);
            }
            clearInterval(timer1);
            setTimeout(function(){ listGroupFight(); }, 300);
            break;
        case "room-22":
            checkSingleFight();
            if (FLAGS.GO_TO_GEY && !FLAGS.REACHED_GEY) {
                setTimeout(function(){ if ($(".goto-room-23").length > 0) DungeonViewer.tryToGoToRoom('room-23'); }, CONFIG.ROOM_TRANSITION_DELAY);
            } else {
                setTimeout(function(){ if ($(".goto-room-20").length > 0) DungeonViewer.tryToGoToRoom('room-20'); }, CONFIG.ROOM_TRANSITION_DELAY);
            }
            break;
        case "room-23":
            checkSingleFight();
            if (FLAGS.GO_TO_GEY && !FLAGS.REACHED_GEY) {
                setTimeout(function(){ if ($(".goto-room-24").length > 0) DungeonViewer.tryToGoToRoom('room-24'); }, CONFIG.ROOM_TRANSITION_DELAY);
            } else {
                setTimeout(function(){ if ($(".goto-room-22").length > 0) DungeonViewer.tryToGoToRoom('room-22'); }, CONFIG.ROOM_TRANSITION_DELAY);
            }
            break;
        case "room-24":
            checkSingleFight();
            if (FLAGS.GO_TO_GEY1 && !FLAGS.REACHED_GEY) {
                setTimeout(function(){ if ($(".goto-room-8").length > 0) DungeonViewer.tryToGoToRoom('room-8'); }, CONFIG.ROOM_TRANSITION_DELAY);
            } else {
                FLAGS.REACHED_GEY = true;
                setTimeout(function(){ if ($(".goto-room-23").length > 0) DungeonViewer.tryToGoToRoom('room-23'); }, CONFIG.ROOM_TRANSITION_DELAY);
            }
            break;
        case "room-8":
            checkSingleFight();
            setTimeout(function(){ if ($('.my-line').length > 0) { checkMyHealth(); }}, CONFIG.HEAL_CHECK_DELAY);
            if (!FLAGS.REACHED_GEY) {
                FLAGS.REACHED_GEY = true;
                setTimeout(function(){ Dungeon.useObject(8, 3); }, CONFIG.OBJECT_USE_DELAY);
                clearInterval(timer1);
                setTimeout(function(){ listGroupGeyFight(); }, CONFIG.GROUP_FIGHT_START_DELAY);
            } else {
                setTimeout(function(){ Dungeon.useObject(7, 4); }, 2000);
                if (FLAGS.USE_BLIN) { setTimeout(function(){ Dungeon.useObject(8, 1); }, 4000); }
                if (FLAGS.USE_COOKIE) { setTimeout(function(){ Dungeon.useObject(8, 0); }, 4000); }
                setTimeout(function(){ if ($(".goto-room-24").length > 0) DungeonViewer.tryToGoToRoom('room-24'); }, 7000);
            }
            break;
        case "room-26":
            checkSingleFight();
            setTimeout(function(){ if ($(".goto-room-27").length > 0) DungeonViewer.tryToGoToRoom('room-27'); }, CONFIG.ROOM_TRANSITION_DELAY);
            break;
        case "room-27":
            checkSingleFight();
            setTimeout(function(){ if ($(".goto-room-28").length > 0) DungeonViewer.tryToGoToRoom('room-28'); }, CONFIG.ROOM_TRANSITION_DELAY);
            clearInterval(timer1);
            setTimeout(function(){ listGroupFight(); }, 300);
            break;
        case "room-28":
            checkSingleFight();
            setTimeout(function(){ if ($(".goto-room-42").length > 0) DungeonViewer.tryToGoToRoom('room-42'); }, CONFIG.ROOM_TRANSITION_DELAY);
            break;
        case "room-42":
            checkSingleFight();
            setTimeout(function(){ if ($(".goto-room-43").length > 0) DungeonViewer.tryToGoToRoom('room-43'); }, CONFIG.ROOM_TRANSITION_DELAY);
            break;
        case "room-43":
            checkSingleFight();
            if (!FLAGS.VISITED_ROOM_35 || FLAGS.VISITED_BURGER) {
                setTimeout(function(){ if ($(".goto-room-30").length > 0) DungeonViewer.tryToGoToRoom('room-30'); }, CONFIG.ROOM_TRANSITION_DELAY);
            } else {
                setTimeout(function(){ if ($(".goto-room-31").length > 0) DungeonViewer.tryToGoToRoom('room-31'); }, CONFIG.ROOM_TRANSITION_DELAY);
            }
            break;
        case "room-30":
            checkSingleFight();
            if (!FLAGS.VISITED_ROOM_35 || FLAGS.VISITED_BURGER) {
                setTimeout(function(){ if ($(".goto-room-35").length > 0) DungeonViewer.tryToGoToRoom('room-35'); }, CONFIG.ROOM_TRANSITION_DELAY);
            } else {
                setTimeout(function(){ if ($(".goto-room-43").length > 0) DungeonViewer.tryToGoToRoom('room-43'); }, CONFIG.ROOM_TRANSITION_DELAY);
            }
            break;
        case "room-35":
            checkSingleFight();
            if (!FLAGS.VISITED_ROOM_35) {
                setTimeout(function(){ Dungeon.useObject(35, 0); }, 200);
            }
            FLAGS.VISITED_ROOM_35 = true;
            if (!FLAGS.VISITED_BURGER) {
                setTimeout(function(){ if ($(".goto-room-30").length > 0) DungeonViewer.tryToGoToRoom('room-30'); }, 300);
            } else {
                setTimeout(function(){ if ($(".goto-room-36").length > 0) DungeonViewer.tryToGoToRoom('room-36'); }, 300);
            }
            break;
        case "room-31":
            checkSingleFight();
            if (!FLAGS.VISITED_BURGER) {
                setTimeout(function(){ if ($(".goto-room-32").length > 0) DungeonViewer.tryToGoToRoom('room-32'); }, CONFIG.ROOM_TRANSITION_DELAY);
                clearInterval(timer1);
                setTimeout(function(){ listGroupFight(); }, 500);
            } else {
                setTimeout(function(){ if ($(".goto-room-43").length > 0) DungeonViewer.tryToGoToRoom('room-43'); }, CONFIG.ROOM_TRANSITION_DELAY);
            }
            break;
        case "room-32":
            checkSingleFight();
            if (!FLAGS.VISITED_BURGER) {
                setTimeout(function(){ if ($(".goto-room-33").length > 0) DungeonViewer.tryToGoToRoom('room-33'); }, CONFIG.ROOM_TRANSITION_DELAY);
            } else {
                setTimeout(function(){ if ($(".goto-room-31").length > 0) DungeonViewer.tryToGoToRoom('room-31'); }, CONFIG.ROOM_TRANSITION_DELAY);
            }
            break;
        case "room-33":
            checkSingleFight();
            if (!FLAGS.VISITED_BURGER) {
                setTimeout(function(){ if ($(".goto-room-34").length > 0) DungeonViewer.tryToGoToRoom('room-34'); }, CONFIG.ROOM_TRANSITION_DELAY);
            } else {
                setTimeout(function(){ if ($(".goto-room-32").length > 0) DungeonViewer.tryToGoToRoom('room-32'); }, CONFIG.ROOM_TRANSITION_DELAY);
            }
            break;
        case "room-34":
            checkSingleFight();
            if (!FLAGS.VISITED_BURGER) {
                setTimeout(function(){ if ($(".goto-room-9").length > 0) DungeonViewer.tryToGoToRoom('room-9'); }, CONFIG.ROOM_TRANSITION_DELAY);
            } else {
                setTimeout(function(){ if ($(".goto-room-33").length > 0) DungeonViewer.tryToGoToRoom('room-33'); }, CONFIG.ROOM_TRANSITION_DELAY);
            }
            break;
        case "room-9":
            checkSingleFight();
            setTimeout(function(){ if ($('.my-line').length > 0) { checkMyHealth(); }}, CONFIG.HEAL_CHECK_DELAY);
            if (!FLAGS.VISITED_BURGER) {
                FLAGS.VISITED_BURGER = true;
                setTimeout(function(){ Dungeon.useObject(9, 4); }, CONFIG.OBJECT_USE_DELAY);
                clearInterval(timer1);
                setTimeout(function(){ listGroupObamaFight(); }, CONFIG.GROUP_FIGHT_START_DELAY);
            } else {
                setTimeout(function(){ Dungeon.useObject(9, 3); }, 2000);
                if (FLAGS.USE_BANKA) { setTimeout(function(){ Dungeon.useObject(9, 0); }, 4000); }
                setTimeout(function(){ if ($(".goto-room-34").length > 0) DungeonViewer.tryToGoToRoom('room-34'); }, 7000);
            }
            break;
        case "room-36":
            checkSingleFight();
            setTimeout(function(){ if ($('.my-line').length > 0) { HealMe(); }}, CONFIG.HEAL_CHECK_DELAY);
            setTimeout(function(){ if ($(".goto-room-44").length > 0) DungeonViewer.tryToGoToRoom('room-44'); }, CONFIG.ROOM_TRANSITION_DELAY);
            break;
        case "room-44":
            checkSingleFight();
            setTimeout(function(){ if ($(".goto-room-37").length > 0) DungeonViewer.tryToGoToRoom('room-37'); }, CONFIG.ROOM_TRANSITION_DELAY);
            clearInterval(timer1);
            setTimeout(function(){ listGroupFight(); }, 300);
            break;
        case "room-37":
            checkSingleFight();
            setTimeout(function(){ if ($('.my-line').length > 0) { HealMe(); }}, CONFIG.HEAL_CHECK_DELAY);
            setTimeout(function(){ if ($(".goto-room-38").length > 0) DungeonViewer.tryToGoToRoom('room-38'); }, CONFIG.ROOM_TRANSITION_DELAY);
            break;
        case "room-38":
            checkSingleFight();
            setTimeout(function(){ if ($('.my-line').length > 0) { HealMe(); }}, CONFIG.HEAL_CHECK_DELAY);
            setTimeout(function(){ if ($(".goto-room-39").length > 0) DungeonViewer.tryToGoToRoom('room-39'); }, CONFIG.ROOM_TRANSITION_DELAY);
            break;
        case "room-39":
            checkSingleFight();
            setTimeout(function(){ if ($('.my-line').length > 0) { HealMe(); }}, CONFIG.HEAL_CHECK_DELAY);
            setTimeout(function(){ if ($(".goto-room-40").length > 0) DungeonViewer.tryToGoToRoom('room-40'); }, CONFIG.ROOM_TRANSITION_DELAY);
            break;
        case "room-40":
            checkSingleFight();
            setTimeout(function(){ if ($('.my-line').length > 0) { HealMe(); }}, CONFIG.HEAL_CHECK_DELAY);
            setTimeout(function(){ if ($(".goto-room-10").length > 0) DungeonViewer.tryToGoToRoom('room-10'); }, CONFIG.ROOM_TRANSITION_DELAY);
            break;
        case "room-10":
            checkSingleFight();
            setTimeout(function(){ if ($('.my-line').length > 0) { Dungeon.heal(); }}, CONFIG.HEAL_CHECK_DELAY);
            if (!FLAGS.VISITED_AMERICA) {
                FLAGS.VISITED_AMERICA = true;
                setTimeout(function(){ Dungeon.useObject(10, 2); }, CONFIG.OBJECT_USE_DELAY);
                clearInterval(timer1);
                setTimeout(function(){ listGroupObamaFight(); }, CONFIG.GROUP_FIGHT_START_DELAY);
            } else {
                setTimeout(function(){ Dungeon.useObject(10, 1); }, 2000);
                clearInterval(timer1);
                if (FLAGS.EXIT_DUNGEON) { setTimeout(function(){ Groups.leave('dungeon'); }, CONFIG.EXIT_DELAY); }
            }
            break;
    }
}

// Инициализация и запуск
var lcPerson = $('#personal').html();
lcPerson = lcPerson.slice(lcPerson.indexOf('<b>') + 3, lcPerson.indexOf(']</b>') + 1);

alert('Привет! ' + lcPerson + ' Что использовать?');

FLAGS.GO_TO_METRO = confirm("Ходить на Метрожу?");
FLAGS.USE_DINO = confirm("Прогонять Агентов Рыком динозавра (2-ой ход в стенке)?");

// Запуск основного цикла
var timer1 = setInterval('mainMoveLoop()', CONFIG.MAIN_LOOP_INTERVAL);

            `);
        } catch (e) {
            window.__mwDungeonAutoplayStarted = false;
            console.error('[Автопрохождение] Ошибка запуска:', e);
            alert('Ошибка запуска автопрохождения: ' + e.message);
        }
    }

    function createButton() {
        if (document.getElementById(BUTTON_ID)) return;

        const button = document.createElement('div');
        button.id = BUTTON_ID;
        button.textContent = 'Автопрохождение';

const soloButton = document.createElement('div');
soloButton.textContent = 'Сброс одиночки';

const groupButton = document.createElement('div');
groupButton.textContent = 'Сброс групповой';

function styleActionButton(btn) {
    Object.assign(btn.style, {
        position: 'absolute',
        left: '0',
        width: '125px',
        height: '32px',
        background: '#333',
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: '2px solid #888',
        borderRadius: '8px',
        fontSize: '12px',
        fontWeight: 'bold',
        cursor: 'pointer',
        boxSizing: 'border-box'
    });
}

styleActionButton(soloButton);
styleActionButton(groupButton);

soloButton.style.top = '85px';
groupButton.style.top = '122px';

soloButton.addEventListener('click', function (e) {
    e.stopPropagation();

    fetch('/player/json/use/2571194644/', {
        method: 'GET',
        credentials: 'include',
        headers: {
            'accept': 'application/json, text/javascript, */*; q=0.01',
            'x-requested-with': 'XMLHttpRequest'
        }
    }).catch(err => console.error('[Сброс одиночки]', err));
});

groupButton.addEventListener('click', function (e) {
    e.stopPropagation();

    fetch('/player/json/use/2426499654/', {
        method: 'GET',
        credentials: 'include',
        headers: {
            'accept': 'application/json, text/javascript, */*; q=0.01',
            'x-requested-with': 'XMLHttpRequest'
        }
    }).catch(err => console.error('[Сброс групповой]', err));
});

button.appendChild(soloButton);
button.appendChild(groupButton);

        Object.assign(button.style, {
            position: 'fixed',
            width: '125px',
            height: '80px',
            padding: '8px',
            background: '#333',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            border: '3px solid #888',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'grab',
            userSelect: 'none',
            touchAction: 'none',
            zIndex: '2147483647',
            boxSizing: 'border-box',
            boxShadow: '0 0 5px black,inset 0 0 8px #555'
        });

        const position = getPosition();
        button.style.left = position.left + 'px';
        button.style.top = position.top + 'px';

        let dragging = false;
        let moved = false;
        let startX = 0;
        let startY = 0;
        let startLeft = 0;
        let startTop = 0;

button.addEventListener('pointerdown', function (e) {
    if (e.target !== button) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    dragging = true;
            moved = false;

            startX = e.clientX;
            startY = e.clientY;
            startLeft = button.offsetLeft;
            startTop = button.offsetTop;

            button.style.cursor = 'grabbing';
            button.setPointerCapture(e.pointerId);
            e.preventDefault();
        });

        button.addEventListener('pointermove', function (e) {
            if (!dragging) return;

            const dx = e.clientX - startX;
            const dy = e.clientY - startY;

            if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
                moved = true;
            }

            button.style.left = Math.max(
                0,
                Math.min(window.innerWidth - button.offsetWidth, startLeft + dx)
            ) + 'px';

            button.style.top = Math.max(
                0,
                Math.min(window.innerHeight - button.offsetHeight, startTop + dy)
            ) + 'px';
        });

        function stopDragging() {
            if (!dragging) return;

            dragging = false;
            button.style.cursor = 'grab';
            savePosition(button.offsetLeft, button.offsetTop);
        }

        button.addEventListener('pointerup', stopDragging);
        button.addEventListener('pointercancel', stopDragging);

        button.addEventListener('click', function (e) {
            e.stopPropagation();

            if (moved) {
                moved = false;
                return;
            }

            startAutomation();
        });

        document.body.appendChild(button);
    }

    function ensureButton() {
        if (!document.body) return;

        if (!isDungeonPage()) {
            const oldButton = document.getElementById(BUTTON_ID);
            if (oldButton) oldButton.remove();
            return;
        }

        createButton();
    }

    ensureButton();

    new MutationObserver(ensureButton).observe(document.documentElement, {
        childList: true,
        subtree: true
    });

    setInterval(ensureButton, 500);
})();


//скрипт на перенос и увеличение кнопок смены страны в рейдах

(function () {
    'use strict';

    const STYLE_ID = 'mw-big-country-arrows-style';

    function addStyles() {
        if (document.getElementById(STYLE_ID)) return;

        const style = document.createElement('style');
        style.id = STYLE_ID;

        style.textContent = `
            .worldtour__footer-actions-2.mw-arrows-ready {
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                flex-wrap: wrap !important;
                gap: 8px !important;
            }

            .mw-big-country-arrow {
                display: inline-flex !important;
                align-items: center !important;
                justify-content: center !important;
                padding: 30px !important;
                margin: 6px !important;
                cursor: pointer !important;
                flex-shrink: 0 !important;
            }

            .mw-big-country-arrow i {
                display: inline-block !important;
                transform: scale(3) !important;
                transform-origin: center !important;
            }
        `;

        document.head.appendChild(style);
    }

    function moveArrows() {
        const countryBlock = document.querySelector('.travel2-country-select-block');
        const footer = document.querySelector('.worldtour__footer-actions-2');

        if (!countryBlock || !footer) return;

        // Ищем стрелки по классам и получаем их ссылки.
        const leftIcon = document.querySelector('.mh-arrow-left');
        const rightIcon = document.querySelector('.mh-arrow-right');

        const leftArrow = leftIcon ? leftIcon.closest('a') : null;
        const rightArrow = rightIcon ? rightIcon.closest('a') : null;

        const buttons = footer.querySelectorAll('button');

        if (!leftArrow || !rightArrow || buttons.length < 2) return;

        const changeOpponent = buttons[0];
        const top20 = buttons[1];

        // Левая стрелка — перед кнопкой смены противника.
        if (leftArrow.parentElement !== footer ||
            leftArrow.nextElementSibling !== changeOpponent) {
            footer.insertBefore(leftArrow, changeOpponent);
        }

        // Правая стрелка — после кнопки поиска Топ-20.
        if (rightArrow.parentElement !== footer ||
            rightArrow.previousElementSibling !== top20) {
            footer.insertBefore(rightArrow, top20.nextSibling);
        }

        leftArrow.classList.add('mw-big-country-arrow');
        rightArrow.classList.add('mw-big-country-arrow');
        footer.classList.add('mw-arrows-ready');
    }

    function init() {
        addStyles();
        moveArrows();

        const observer = new MutationObserver(() => {
            moveArrows();
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    init();
})();







//скрипт на рейды автобой

(function () {
    'use strict';

    const BUTTON_ID = 'mw-go-raid-btn';
    const STORAGE_KEY = 'mw-go-raid-position';
    const ENABLE_KEY = 'mw-go-raid-enabled';

    let enabled = localStorage.getItem(ENABLE_KEY) !== 'false';
    let waitingForSkip = false;
    let observer = null;
    let waitTimer = null;

    function isTravelPage() {
        return location.pathname.replace(/\/+$/, '') === '/travel2';
    }

    function isFightPage() {
        return /^\/fight\/\d+$/.test(location.pathname.replace(/\/+$/, ''));
    }

    function getPosition() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
                left: 20,
                top: 200
            };
        } catch {
            return { left: 20, top: 200 };
        }
    }

    function savePosition(left, top) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ left, top }));
    }

    function updateButtonAppearance() {
        const button = document.getElementById(BUTTON_ID);
        if (!button) return;

        let line = button.querySelector('.mw-go-raid-cross');

        if (!enabled && !line) {
            line = document.createElement('div');
            line.className = 'mw-go-raid-cross';

            Object.assign(line.style, {
                position: 'absolute',
                width: '88px',
                height: '7px',
                background: 'red',
                border: '1px solid #700',
                borderRadius: '3px',
                transform: 'rotate(-45deg)',
                pointerEvents: 'none',
                zIndex: '2'
            });

            button.appendChild(line);
        }

        if (enabled && line) line.remove();

        button.style.opacity = enabled ? '1' : '0.65';
    }

    function stopWaiting() {
        waitingForSkip = false;

        if (observer) {
            observer.disconnect();
            observer = null;
        }

        if (waitTimer) {
            clearInterval(waitTimer);
            waitTimer = null;
        }
    }

    function findSkipButton() {
        if (!isFightPage()) return null;

        const button = document.querySelector(
            'button.skip-npc-fight-btn'
        );

        if (!button || button.offsetParent === null) return null;

        return button;
    }

    function checkSkipButton() {
        if (!enabled || !waitingForSkip) return;

        const button = findSkipButton();

        if (!button) return;

        // Завершаем ожидание до клика, чтобы исключить повторное нажатие
        stopWaiting();

        button.click();

        console.log('[GO RAID] Кнопка пропуска нажата');
    }

    function startWaitingForSkip() {
        if (!enabled || waitingForSkip) return;

        waitingForSkip = true;

        console.log('[GO RAID] Ожидание перехода на страницу боя');

        observer = new MutationObserver(checkSkipButton);

        observer.observe(document.documentElement, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['class', 'style', 'hidden']
        });

        waitTimer = setInterval(checkSkipButton, 100);

        // Первая проверка, если кнопка уже появилась
        checkSkipButton();
    }

    // Физический клик по кнопке атаки босса
    document.addEventListener('click', function (event) {
        if (!enabled || !isTravelPage() || !event.isTrusted) return;
        if (!(event.target instanceof Element)) return;

        const attackButton = event.target.closest(
            'button.worldtour__button-big[onclick*="Worldtour2.startFight"]'
        );

        if (!attackButton) return;

        console.log('[GO RAID] Физический клик по атаке обнаружен');

        startWaitingForSkip();
    }, true);

    function toggleEnabled() {
        enabled = !enabled;

        localStorage.setItem(ENABLE_KEY, String(enabled));

        if (!enabled) {
            stopWaiting();
            console.log('[GO RAID] Выключена');
        } else {
            console.log('[GO RAID] Включена');
        }

        updateButtonAppearance();
    }

    function createButton() {
        if (document.getElementById(BUTTON_ID)) return;

        const button = document.createElement('div');
        button.id = BUTTON_ID;
        button.textContent = 'GO RAID';

        Object.assign(button.style, {
            position: 'fixed',
            width: '80px',
            height: '80px',
            background: '#333',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '3px solid #888',
            borderRadius: '12px',
            fontSize: '18px',
            fontWeight: 'bold',
            cursor: 'grab',
            userSelect: 'none',
            touchAction: 'none',
            zIndex: '2147483647',
            boxSizing: 'border-box',
            boxShadow: '0 0 5px black,inset 0 0 8px #555'
        });

        const position = getPosition();
        button.style.left = position.left + 'px';
        button.style.top = position.top + 'px';

        let dragging = false;
        let moved = false;
        let startX = 0;
        let startY = 0;
        let startLeft = 0;
        let startTop = 0;

        button.addEventListener('pointerdown', event => {
            if (event.button !== 0 && event.pointerType === 'mouse') return;

            dragging = true;
            moved = false;

            startX = event.clientX;
            startY = event.clientY;
            startLeft = button.offsetLeft;
            startTop = button.offsetTop;

            button.style.cursor = 'grabbing';
            button.setPointerCapture(event.pointerId);
            event.preventDefault();
        });

        button.addEventListener('pointermove', event => {
            if (!dragging) return;

            const dx = event.clientX - startX;
            const dy = event.clientY - startY;

            if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;

            button.style.left = Math.max(
                0,
                Math.min(window.innerWidth - button.offsetWidth, startLeft + dx)
            ) + 'px';

            button.style.top = Math.max(
                0,
                Math.min(window.innerHeight - button.offsetHeight, startTop + dy)
            ) + 'px';
        });

        button.addEventListener('pointerup', () => {
            if (!dragging) return;

            dragging = false;
            button.style.cursor = 'grab';
            savePosition(button.offsetLeft, button.offsetTop);
        });

        button.addEventListener('pointercancel', () => {
            dragging = false;
            button.style.cursor = 'grab';
            savePosition(button.offsetLeft, button.offsetTop);
        });

        button.addEventListener('click', event => {
            event.stopPropagation();

            if (moved) {
                moved = false;
                return;
            }

            toggleEnabled();
        });

        document.body.appendChild(button);
        updateButtonAppearance();
    }

    // Управление только отображением кнопки.
    // Ожидание боя здесь НЕ останавливаем.
    function ensureButton() {
        if (!document.body) return;

        const existing = document.getElementById(BUTTON_ID);

        if (!isTravelPage()) {
            if (existing) existing.remove();
            return;
        }

        createButton();
    }

    ensureButton();

    new MutationObserver(ensureButton).observe(
        document.documentElement,
        {
            childList: true,
            subtree: true
        }
    );

    setInterval(ensureButton, 500);

})();





//скрипт на запуск грзуовиков





(function () {
    'use strict';

    if (window.top !== window.self) return;

    const STORAGE_SEND = 'mw-patriot-send';
    const STORAGE_TOGGLE = 'mw-patriot-toggle';

    const ICON_URL = 'https://www.moswar.ru/@/images/loc/crimea/trucks/015.png';

    const BUTTON_SEND_ID = 'mw-patriot-send-btn';
    const BUTTON_TOGGLE_ID = 'mw-patriot-toggle-btn';

    if (window.mwPatriotTrucksActivator) {
        window.mwPatriotTrucksActivator.ensure();
        return;
    }

    let sendBtn = null;
    let toggleBtn = null;
    let runningSend = false;
    let runningToggle = false;

    function onButovoPage() {
        return location.pathname.replace(/\/+$/, '') === '/butovo';
    }

    function makeDraggable(element, storageName) {
        let dragging = false;
        let moved = false;
        let startX = 0;
        let startY = 0;
        let startLeft = 0;
        let startTop = 0;

        element.addEventListener('pointerdown', e => {
            if (e.button !== undefined && e.button !== 0) return;

            dragging = true;
            moved = false;
            startX = e.clientX;
            startY = e.clientY;
            startLeft = element.offsetLeft;
            startTop = element.offsetTop;

            try {
                element.setPointerCapture(e.pointerId);
            } catch (_) {}
        });

        element.addEventListener('pointermove', e => {
            if (!dragging) return;

            const dx = e.clientX - startX;
            const dy = e.clientY - startY;

            if (!moved && Math.abs(dx) < 5 && Math.abs(dy) < 5) return;
            moved = true;

            const x = Math.max(0, Math.min(
                window.innerWidth - element.offsetWidth,
                startLeft + dx
            ));

            const y = Math.max(0, Math.min(
                window.innerHeight - element.offsetHeight,
                startTop + dy
            ));

            element.style.left = x + 'px';
            element.style.top = y + 'px';

            e.preventDefault();
        });

        function finish(e) {
            if (!dragging) return;

            dragging = false;

            try {
                element.releasePointerCapture(e.pointerId);
            } catch (_) {}

            if (moved) {
                localStorage.setItem(storageName + '-x', element.offsetLeft);
                localStorage.setItem(storageName + '-y', element.offsetTop);
            }

            setTimeout(() => {
                moved = false;
            }, 100);
        }

        element.addEventListener('pointerup', finish);
        element.addEventListener('pointercancel', finish);

        return () => moved;
    }

    function showMessage(text, color = '#009900', duration = 2500) {
        const msg = document.createElement('div');
        msg.textContent = text;

        msg.style.cssText = `
            position:fixed;
            left:50%;
            top:50%;
            transform:translate(-50%,-50%);
            background:${color};
            color:white;
            padding:18px 28px;
            font-size:24px;
            font-weight:bold;
            border:3px solid black;
            border-radius:15px;
            z-index:2147483647;
            box-shadow:0 0 20px black;
        `;

        document.body.appendChild(msg);
        setTimeout(() => msg.remove(), duration);
    }

    function finishAndReload() {
        showMessage('ГОТОВО', '#009900', 500);

        setTimeout(() => {
            location.reload();
        }, 500);
    }

    function buyRequest(truck) {
        return fetch('https://www.moswar.ru/butovo/crimea/', {
            headers: {
                'accept': 'application/json, text/javascript, */*; q=0.01',
                'accept-language': 'ru-RU,ru;q=0.9,en-US;q=0.8,en;q=0.7',
                'content-type': 'application/x-www-form-urlencoded; charset=UTF-8',
                'x-requested-with': 'XMLHttpRequest'
            },
            referrer: 'https://www.moswar.ru/butovo/',
            body: `action=patriot-buy&truck=${truck}&currency=0&mode=truck`,
            method: 'POST',
            mode: 'cors',
            credentials: 'include'
        });
    }

    function sendRequest(truck) {
        return fetch('https://www.moswar.ru/butovo/crimea/', {
            headers: {
                'accept': 'application/json, text/javascript, */*; q=0.01',
                'accept-language': 'ru-RU,ru;q=0.9,en-US;q=0.8,en;q=0.7',
                'content-type': 'application/x-www-form-urlencoded; charset=UTF-8',
                'x-requested-with': 'XMLHttpRequest'
            },
            referrer: 'https://www.moswar.ru/butovo/',
            body:
                `action=patriot-send&mode=truck&truck=${truck}` +
                '&autoprolong=checked' +
                '&upgrade0=1&upgrade1=1&upgrade2=1' +
                '&upgrade3=1&upgrade4=1&upgrade5=1',
            method: 'POST',
            mode: 'cors',
            credentials: 'include'
        });
    }

    function toggleRequest(truck) {
        return fetch('https://www.moswar.ru/butovo/crimea/', {
            headers: {
                'accept': 'application/json, text/javascript, */*; q=0.01',
                'accept-language': 'ru-RU,ru;q=0.9,en-US;q=0.8,en;q=0.7',
                'content-type': 'application/x-www-form-urlencoded; charset=UTF-8',
                'x-requested-with': 'XMLHttpRequest'
            },
            referrer: 'https://www.moswar.ru/butovo/',
            body: `action=patriot-truck-toggle&truck=${truck}&mode=truck`,
            method: 'POST',
            mode: 'cors',
            credentials: 'include'
        });
    }

    async function sendAllTrucks() {
        if (!onButovoPage() || runningSend || runningToggle) return;

        runningSend = true;
        sendBtn.style.background = '#996600';

        try {
            const buyPromises = [];

            for (let truck = 0; truck <= 17; truck++) {
                buyPromises.push(
                    buyRequest(truck).then(response => {
                        if (!response.ok) {
                            console.warn(`Закупка truck=${truck}: HTTP ${response.status}`);
                        }
                        return response;
                    })
                );
            }

            console.log('Запущены 18 запросов закупки грузовиков.');

            const buyResults = await Promise.allSettled(buyPromises);

            const buyErrors = buyResults.filter(result =>
                result.status === 'rejected'
            );

            const buyHttpErrors = buyResults.filter(result =>
                result.status === 'fulfilled' && !result.value.ok
            );

            if (buyErrors.length || buyHttpErrors.length) {
                console.error('Ошибки закупки:', {
                    rejected: buyErrors,
                    httpErrors: buyHttpErrors
                });
            }

            console.log('Все запросы закупки завершились. Начинаем отправку.');

            const sendPromises = [];

            for (let truck = 0; truck <= 17; truck++) {
                sendPromises.push(
                    sendRequest(truck).then(response => {
                        if (!response.ok) {
                            console.warn(`Отправка truck=${truck}: HTTP ${response.status}`);
                        }
                        return response;
                    })
                );
            }

            console.log('Запущены 18 запросов отправки грузовиков.');

            const sendResults = await Promise.allSettled(sendPromises);

            const sendErrors = sendResults.filter(result =>
                result.status === 'rejected'
            );

            const sendHttpErrors = sendResults.filter(result =>
                result.status === 'fulfilled' && !result.value.ok
            );

            if (sendErrors.length || sendHttpErrors.length) {
                console.error('Ошибки отправки:', {
                    rejected: sendErrors,
                    httpErrors: sendHttpErrors
                });
            }

            console.log('Все запросы отправки завершились.');
        } catch (error) {
            console.error('Ошибка выполнения закупки или отправки:', error);
            showMessage('ОШИБКА. СМОТРИ КОНСОЛЬ', '#cc0000', 3000);
            return;
        } finally {
            runningSend = false;
        }

        finishAndReload();
    }

    async function toggleAllTrucks() {
        if (!onButovoPage() || runningToggle || runningSend) return;

        runningToggle = true;
        toggleBtn.style.background = '#996600';

        const trucks = [];

        for (let truck = 0; truck <= 17; truck++) {
            if (truck === 14 || truck === 15) continue;
            trucks.push(truck);
        }

        const promises = trucks.map(truck =>
            toggleRequest(truck).then(response => {
                if (!response.ok) {
                    console.warn(`Переключение truck=${truck}: HTTP ${response.status}`);
                }
                return response;
            })
        );

        console.log('Запущены запросы переключения:', trucks);

        const results = await Promise.allSettled(promises);

        const errors = results.filter(result => result.status === 'rejected');
        if (errors.length) {
            console.error('Ошибок переключения:', errors);
        }

        console.log('Все запросы переключения завершились.');

        runningToggle = false;
        finishAndReload();
    }

    function createButton(id, storage, defaultX, defaultY, crossed, title, callback) {
        if (!document.body || document.getElementById(id)) return null;

        const button = document.createElement('div');
        button.id = id;

        button.style.cssText = `
            position:fixed;
            left:${localStorage.getItem(storage + '-x') ?? defaultX}px;
            top:${localStorage.getItem(storage + '-y') ?? defaultY}px;
            width:80px;
            height:80px;
            background:#333;
            color:white;
            display:flex;
            align-items:center;
            justify-content:center;
            border:3px solid #888;
            border-radius:12px;
            cursor:grab;
            user-select:none;
            touch-action:none;
            z-index:2147483647;
            box-sizing:border-box;
            box-shadow:0 0 5px black,inset 0 0 8px #555;
        `;

        const img = document.createElement('img');
        img.src = ICON_URL;
        img.style.cssText = `
            width:64px;
            height:64px;
            object-fit:contain;
            pointer-events:none;
            user-select:none;
        `;

        button.appendChild(img);

        if (crossed) {
            const line = document.createElement('div');
            line.style.cssText = `
                position:absolute;
                left:4px;
                top:35px;
                width:66px;
                height:7px;
                background:#ff0000;
                border:1px solid #990000;
                border-radius:4px;
                transform:rotate(-45deg);
                pointer-events:none;
                box-shadow:0 0 3px black;
            `;
            button.appendChild(line);
        }

        button.title = title;
        document.body.appendChild(button);

        const wasMoved = makeDraggable(button, storage);

        button.addEventListener('click', () => {
            if (wasMoved()) return;
            if (!onButovoPage()) return;
            callback();
        });

        return button;
    }

    function updateVisibility() {
        if (sendBtn && sendBtn.isConnected) {
            sendBtn.style.display = onButovoPage() ? 'flex' : 'none';
        }

        if (toggleBtn && toggleBtn.isConnected) {
            toggleBtn.style.display = onButovoPage() ? 'flex' : 'none';
        }
    }

    function ensure() {
        if (!document.body) return;

        if (!document.getElementById(BUTTON_SEND_ID)) {
            sendBtn = createButton(
                BUTTON_SEND_ID,
                STORAGE_SEND,
                20,
                200,
                false,
                'Сначала закупить грузовики 0–17, затем отправить 0–17',
                sendAllTrucks
            );
        } else {
            sendBtn = document.getElementById(BUTTON_SEND_ID);
        }

        if (!document.getElementById(BUTTON_TOGGLE_ID)) {
            toggleBtn = createButton(
                BUTTON_TOGGLE_ID,
                STORAGE_TOGGLE,
                110,
                200,
                true,
                'Переключить грузовики 1–13 и 16–17',
                toggleAllTrucks
            );
        } else {
            toggleBtn = document.getElementById(BUTTON_TOGGLE_ID);
        }

        updateVisibility();
    }

    window.mwPatriotTrucksActivator = { ensure };

    ensure();

    setInterval(ensure, 500);

    new MutationObserver(() => {
        ensure();
    }).observe(document.documentElement, {
        childList: true,
        subtree: true
    });

})();





// Нажиматель лабубу кроме нефти и крыс

(function () {
    'use strict';

    if (window.top !== window.self) return;

    const BUTTON_ID = 'mw-labubu-btn';
    const STORAGE = 'mw-labubu';
    const DELAY = 80;

    if (window.mwLabubuActivator) {
        window.mwLabubuActivator.ensure();
        return;
    }

    const codes = [];

    for (let n = 1; n <= 25; n++) codes.push(`labubu_0_${n}`);
    for (let n = 27; n <= 50; n++) codes.push(`labubu_1_${n}`);
    for (let n = 51; n <= 63; n++) codes.push(`labubu_2_${n}`);
    for (let n = 65; n <= 70; n++) codes.push(`labubu_2_${n}`);

    const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

    let btn = null;
    let running = false;

    function onLabubuPage() {
        return location.pathname.replace(/\/+$/, '') === '/labubu';
    }

    function makeDraggable(element, storageName) {
        let dragging = false;
        let moved = false;
        let startX = 0;
        let startY = 0;
        let startLeft = 0;
        let startTop = 0;

        element.addEventListener('pointerdown', e => {
            if (e.button !== undefined && e.button !== 0) return;

            dragging = true;
            moved = false;
            startX = e.clientX;
            startY = e.clientY;
            startLeft = element.offsetLeft;
            startTop = element.offsetTop;

            try {
                element.setPointerCapture(e.pointerId);
            } catch (_) {}
        });

        element.addEventListener('pointermove', e => {
            if (!dragging) return;

            const dx = e.clientX - startX;
            const dy = e.clientY - startY;

            if (!moved && Math.abs(dx) < 5 && Math.abs(dy) < 5) return;
            moved = true;

            const x = Math.max(0, Math.min(
                window.innerWidth - element.offsetWidth,
                startLeft + dx
            ));

            const y = Math.max(0, Math.min(
                window.innerHeight - element.offsetHeight,
                startTop + dy
            ));

            element.style.left = x + 'px';
            element.style.top = y + 'px';

            e.preventDefault();
        });

        function finish(e) {
            if (!dragging) return;

            dragging = false;

            try {
                element.releasePointerCapture(e.pointerId);
            } catch (_) {}

            if (moved) {
                localStorage.setItem(storageName + '-x', element.offsetLeft);
                localStorage.setItem(storageName + '-y', element.offsetTop);
            }

            setTimeout(() => {
                moved = false;
            }, 100);
        }

        element.addEventListener('pointerup', finish);
        element.addEventListener('pointercancel', finish);

        return () => moved;
    }

    function showMessage(text, color = '#009900') {
        const msg = document.createElement('div');
        msg.textContent = text;
        msg.style.cssText = `
            position:fixed;
            left:50%;
            top:50%;
            transform:translate(-50%,-50%);
            background:${color};
            color:white;
            padding:18px 28px;
            font-size:24px;
            font-weight:bold;
            border:3px solid black;
            border-radius:15px;
            z-index:2147483647;
            box-shadow:0 0 20px black;
        `;

        document.body.appendChild(msg);
        setTimeout(() => msg.remove(), 2500);
    }

    async function activateAll() {
        if (!onLabubuPage() || running) return;

        running = true;
        btn.style.background = '#996600';

        let errors = 0;

        try {
            for (let i = 0; i < codes.length; i++) {
                const body = new URLSearchParams({
                    action: 'activate',
                    code: codes[i],
                    ajax: '1',
                    __referrer: '/labubu/',
                    return_url: '/labubu/'
                });

                // Не ждём ответа, но сохраняем интервал между отправками.
                fetch('/labubu/', {
                    method: 'POST',
                    headers: {
                        'content-type': 'application/x-www-form-urlencoded; charset=UTF-8',
                        'x-requested-with': 'XMLHttpRequest'
                    },
                    body: body.toString(),
                    credentials: 'include'
                }).then(response => {
                    if (!response.ok) {
                        console.warn(codes[i], 'HTTP', response.status);
                    }
                }).catch(error => {
                    console.error(codes[i], error);
                });

                btn.textContent = `${i + 1}/${codes.length}`;
                await sleep(DELAY);
            }

           btn.textContent = 'Готово';
showMessage('Активация лабубу завершена');

setTimeout(() => {
    location.reload();
}, 1000);

        } catch (error) {
            errors++;
            console.error(error);
            showMessage(`Ошибка: ${errors}`, '#c00000');
        } finally {
            running = false;
            btn.style.background = '#333';
        }
    }

    function createButton() {
        if (!document.body || document.getElementById(BUTTON_ID)) return;

        btn = document.createElement('div');
        btn.id = BUTTON_ID;
        btn.textContent = 'LB';

        btn.style.cssText = `
            position:fixed;
            left:${localStorage.getItem(STORAGE + '-x') ?? 20}px;
            top:${localStorage.getItem(STORAGE + '-y') ?? 200}px;
            width:80px;
            height:80px;
            background:#333;
            color:white;
            display:flex;
            align-items:center;
            justify-content:center;
            border:3px solid #888;
            border-radius:12px;
            font-size:26px;
            font-weight:bold;
            cursor:grab;
            user-select:none;
            touch-action:none;
            z-index:2147483647;
            box-sizing:border-box;
            box-shadow:0 0 5px black,inset 0 0 8px #555;
        `;

        document.body.appendChild(btn);

        const wasMoved = makeDraggable(btn, STORAGE);

        btn.addEventListener('click', () => {
            if (wasMoved()) return;
            if (!onLabubuPage()) return;
            activateAll();
        });

        updateVisibility();
    }

    function updateVisibility() {
        if (!btn || !btn.isConnected) return;
        btn.style.display = onLabubuPage() ? 'flex' : 'none';
    }

    function ensure() {
        if (!document.body) return;

        if (!document.getElementById(BUTTON_ID)) {
            btn = null;
            createButton();
        } else {
            btn = document.getElementById(BUTTON_ID);
            updateVisibility();
        }
    }

    window.mwLabubuActivator = { ensure };

    ensure();

    // Повторная проверка помогает при динамической перерисовке страницы.
    setInterval(ensure, 500);

    // Следим за заменой содержимого страницы.
    new MutationObserver(() => {
        ensure();
    }).observe(document.documentElement, {
        childList: true,
        subtree: true
    });

})();

// СКРИПТ НА НЕФТЕПРОВОД
(function () {
    'use strict';

    const W = (typeof unsafeWindow !== 'undefined') ? unsafeWindow : window;
    const $ = W.jQuery;
    if (!$) return;

    // ============================================================
    //  КОНСТАНТЫ
    // ============================================================
    const COST_ESCAPE = 15;      // «Другой патруль»
    const COST_ATTACK = 30;      // «Напасть»
    const COST_SKIP_WAIT = 20;   // «Выполнить мгновенно» (ожидание квеста без Лабубы)
    const RESET_TYPE_BILET = 2;  // сброс за партбилет. type 1 — мёд, НЕ ИСПОЛЬЗУЕМ
    const RESET_COST = 10;       // партбилетов за один сброс (-40 подозрительности)

    const REROLL_DELAY = 700;    // пауза между «Другой патруль» (игра 0.6 сек анимирует смену награды)
    const DUEL_DELAY   = 1300;   // сколько показываем страницу дуэли перед возвратом на трубу
    const QUEST_DELAY  = 800;    // пауза между действиями квеста (видно кубики)
    const NEXT_DELAY   = 1500;   // пауза после выхода из квеста (игра рисует галочку и следующий вентиль)
    const POLL_STEP    = 150;    // шаг опроса DOM
    const POLL_TIMEOUT = 9000;   // максимум ждать страницу нефтепровода
    const MAX_REROLLS  = 200;    // предохранитель перебора на одном шаге
    const SAME_STEP_STOP = 3;    // стоп, если шаг не растёт N нападений подряд (проигрыши)
    const FIGHT_STUCK_STOP = 8;  // стоп, если не удаётся выйти из боя
    const GROUP_FIGHT_TIMEOUT = 120000; // максимум ждём окончания группового боя
    const COOLDOWN_TRIES = 60;   // «слишком часто»: ждём по 5 сек, максимум 5 минут
    const WEAK_TRIES   = 5;      // «слишком слабы»: лечимся и повторяем, максимум N раз подряд
    const WEAK_DELAY   = 2000;   // пауза после лечения перед повтором

    const LS_CFG = 'mw_neftsearch_cfg_v1';

    // Диапазоны шагов → порог «≥»: r1=1-7, r8=8-14, r16=15-22, r23=23-29, boss=30
    // (максимум игры по наблюдениям = floor(step / 7.5) + 2; на 30-м — отдельный, 18)
    const DEFAULT_CFG = {
        modeLabubu: false,   // Проходить с активной Лабубой
        modeBilet: false,    // Проходить за партбилеты
        ranges: { r1: 0, r8: 0, r16: 0, r23: 0, boss: 0 },
        // Пороги для акции Х2 — у неё свои диапазоны вентилей и свои максимумы (сняты на боевом сервере):
        // x1=1-7, x8=8, x9=9-14, x15=15-18, x19=19-22, x23=23-29, xboss=30.
        // Вентили 19 и 22 на бою не наблюдались — отнесены к группе 20-21; порог всё равно режется максимумом игры.
        x2: { x1: 0, x8: 0, x9: 0, x15: 0, x19: 0, x23: 0, xboss: 0 }
    };

    // максимально возможная награда по диапазонам (больше ввести нельзя)
    const RANGE_MAX = { r1: 2, r8: 3, r16: 4, r23: 5, boss: 18 };
    const RANGE_KEYS = Object.keys(RANGE_MAX);
    const X2_MAX = { x1: 3, x8: 4, x9: 8, x15: 10, x19: 15, x23: 21, xboss: 56 };
    const X2_KEYS = Object.keys(X2_MAX);
    const FIELD_MAX = Object.assign({}, RANGE_MAX, X2_MAX);   // id поля «mw-ns-<ключ>» → максимум ввода

    let cfg = loadCfg();
    let isRunning = false;
    let panelCollapsed = true;   // панель свёрнута по умолчанию на каждой загрузке
    let statusText = '';
    let observer = null;

    // ============================================================
    //  ХРАНИЛИЩЕ
    // ============================================================
    function loadCfg() {
        try {
            const raw = localStorage.getItem(LS_CFG);
            if (raw) {
                const c = Object.assign({}, DEFAULT_CFG, JSON.parse(raw));
                c.ranges = Object.assign({}, DEFAULT_CFG.ranges, c.ranges || {});
                c.x2 = Object.assign({}, DEFAULT_CFG.x2, c.x2 || {});
                return c;
            }
        } catch (e) {}
        return JSON.parse(JSON.stringify(DEFAULT_CFG));
    }
    function saveCfg() { try { localStorage.setItem(LS_CFG, JSON.stringify(cfg)); } catch (e) {} }

    function thresholdForStep(step, typeStep) {
        if (typeStep === 'b' || step >= 30) return cfg.ranges.boss;
        if (step >= 23) return cfg.ranges.r23;
        if (step >= 15) return cfg.ranges.r16;   // 15-22 (ключ r16 исторический: 15-й вентиль тоже даёт до 4)
        if (step >= 8) return cfg.ranges.r8;     // 8-14
        return cfg.ranges.r1; // 1-7
    }

    function thresholdX2ForStep(step, typeStep) {
        const x = cfg.x2;
        if (typeStep === 'b' || step >= 30) return x.xboss;
        if (step >= 23) return x.x23;   // 23-29
        if (step >= 19) return x.x19;   // 19-22
        if (step >= 15) return x.x15;   // 15-18
        if (step >= 9) return x.x9;     // 9-14
        if (step >= 8) return x.x8;     // 8
        return x.x1;                    // 1-7
    }

    // Обычный максимум игры для вентиля. Если игра называет больше — идёт акция Х2, берём пороги из колонки Х2.
    const normalMaxForStep = (step, typeStep) => (typeStep === 'b' || step >= 30) ? RANGE_MAX.boss : Math.floor(step / 7.5) + 2;

    // ============================================================
    //  ХЕЛПЕРЫ
    // ============================================================
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    function log(msg) { console.log('[NeftSearch] ' + msg); }
    const onNeft = () => /^\/neftlenin\//.test(location.pathname);
    const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const isSuspError = r => /подозрительност/i.test(plain(r && r.error));
    const isTooOften = r => /слишком часто/i.test(plain(r && (r.error || r.alertbox)));
    const isWeak = r => /слишком слаб/i.test(plain(r && (r.error || r.alertbox)));
    const isGroupFightUrl = url => /^\/fight\/\d+/.test(String(url || ''));

    async function waitFor(fn, timeout, interval) {
        const t0 = Date.now();
        while (Date.now() - t0 < (timeout || POLL_TIMEOUT)) { const v = fn(); if (v) return v; await sleep(interval || POLL_STEP); }
        return null;
    }

    // прямой запрос к игре, мимо её кнопок: POST /neftlenin/ ajax=1&action=...
    function api(action, extra) {
        return new Promise(resolve => {
            $.post('/neftlenin/', Object.assign({ ajax: 1, action: action }, extra || {}), null, 'json')
                .done(d => resolve(d || {}))
                .fail(() => resolve({ result: 0, error: 'нет ответа от игры' }));
        });
    }

    // тихий запрос состояния (ничего не меняет в игре)
    const getState = () => api('getTimer');

    // Вызвать функцию самой игры (NeftLenin.<name>) и дождаться её запроса.
    // Игра сама рисует результат — окно награды, кубики, шкалу подозрительности, переход в бой.
    // Возвращает JSON-ответ запроса; null — функция запрос не отправила (например, кнопки заблокированы).
    async function gameCall(name, arg) {
        const N = W.NeftLenin;
        if (!N || typeof N[name] !== 'function') return { result: 0, error: 'в игре нет функции ' + name };
        let jq = null, settle = null;
        const answer = new Promise(resolve => { settle = resolve; });
        const orig = $.post;
        // Ответ забираем в обёртке над колбэком игры, а не через .done(): колбэк игры иногда падает
        // (viewMission после preMission с Лабубой — «Cannot read properties of undefined»), и тогда
        // jQuery обрывает цепочку — .done() не вызвался бы никогда, а цикл завис бы на этом месте.
        $.post = function (url, data, cb, type) {
            const wrapped = (typeof cb !== 'function') ? cb : function (d) {
                try { return cb.apply(this, arguments); }
                catch (e) { log('⚠️ ошибка в коде игры (' + name + '): ' + e.message); }
                finally { settle(d || {}); }
            };
            jq = orig.call(this, url, data, wrapped, type);
            return jq;
        };
        try { N[name](arg); }
        catch (e) { return { result: 0, error: e.message }; }
        finally { $.post = orig; }
        if (!jq) return null;
        jq.done(d => settle(d || {})).fail(() => settle({ result: 0, error: 'нет ответа от игры' }));
        return answer;
    }

    // страница нефтепровода открыта и отрисована
    const neftReady = () => onNeft() && !!document.querySelector('#content .pipeline-actions') && !!W.NeftLenin;
    async function waitNeftReady() { const ok = await waitFor(neftReady); await sleep(400); return !!ok; }
    async function ensureNeftPage() {
        if (neftReady()) return true;
        goNeft('/neftlenin/');
        return waitNeftReady();
    }

    // Акционные ресурсы, которые умеем собирать: класс из eventNeftlenin.class → имена картинок награды.
    // искры — sparkles.png, пули — bullets.png / bullet.png, снежинки — snowflake.png (все лежат в /@/images/obj/).
    const REWARD_FILES = {
        sparkles:  ['sparkles'],
        bullet:    ['bullets', 'bullet'],
        bullets:   ['bullets', 'bullet'],
        snowflake: ['snowflake']
    };
    const ALL_REWARD_FILES = ['sparkles', 'bullets', 'bullet', 'snowflake'];

    // количество акционного ресурса в награде патруля (0, если его нет)
    function rewardCount(html, cls) {
        const stem = String(cls || '').toLowerCase();
        // незнакомый или пустой класс — ищем любой из известных ресурсов (акционный в награде всегда один)
        const files = REWARD_FILES[stem] || ALL_REWARD_FILES;
        let best = 0;
        $('<div>').html(html || '').find('.object-thumb').each(function () {
            const file = String($(this).find('img').attr('src') || '').split('?')[0].split('/').pop().toLowerCase().replace(/\.\w+$/, '');
            const known = files.indexOf(file) !== -1;
            const byName = !!stem && !!file && (file.indexOf(stem) === 0 || stem.indexOf(file) === 0);
            if (!known && !byName) return;
            const n = parseInt($(this).find('.count').text().replace(/[^\d]/g, ''), 10) || 1;
            if (n > best) best = n;
        });
        return best;
    }

    function gameAlert(title, text) {
        try { if (typeof W.showAlert === 'function') { W.showAlert(title, text); return; } } catch (e) {}
        alert(title + '\n' + text);
    }

    function goNeft(path) {
        try { W.AngryAjax.goToUrl(path || '/neftlenin/'); } catch (e) { location.href = path || '/neftlenin/'; }
    }

    // лечимся перед боем, чтобы не словить «Вы слишком слабы» (как в Крысах)
    async function restoreHP() {
        const body = new FormData();
        body.append('action', 'restorehp');
        await fetch('/player/restorehp/', { body, method: 'POST', mode: 'cors', credentials: 'include' });
    }

    // игра ответила «слишком слабы» — лечимся ещё раз и даём ей время перед повтором
    async function healAndWait() {
        try { await restoreHP(); } catch (e) {}
        await sleep(WEAK_DELAY);
    }

    // групповой бой: частые POST attack решают бой на сервере, без таймеров хода (как в Крысах)
    async function makeTurn(count) {
        for (let i = 0; i < count; i++) {
            const res = await fetch('/fight/', {
                headers: { accept: '*/*', 'content-type': 'application/x-www-form-urlencoded; charset=UTF-8', 'x-requested-with': 'XMLHttpRequest' },
                body: 'action=attack&json=1', method: 'POST', mode: 'cors', credentials: 'include'
            });
            const data = JSON.parse(await res.text());
            if (data.result === 0) break; // бой завершён
        }
    }

    // после группового боя игра держит персонажа «в бою», пока не перейдёшь по «В нефтепровод им. Ленина»
    // Бой идёт своим чередом (ход — до 10 секунд), пользователь видит страницу боя. Когда бой закончен,
    // на ней появляется кнопка «В нефтепровод им. Ленина» — тогда и уходим. Раньше уходить бесполезно:
    // игра сразу возвращает с /neftlenin/from_battle обратно в бой.
    async function finishGroupFight() {
        const onFightPage = () => /^\/fight\//.test(location.pathname);
        const exitBtn = () => document.querySelector('[href*="/neftlenin/from_battle"]');
        const t0 = Date.now();
        let lastTry = t0;
        while (isRunning && Date.now() - t0 < GROUP_FIGHT_TIMEOUT) {
            try { await makeTurn(50); } catch (e) {}
            const ended = await waitFor(exitBtn, 3000, 300);
            // запасной выход раз в 12 секунд — если кнопку не нашли или мы вообще не на странице боя
            if (ended || !onFightPage() || Date.now() - lastTry > 12000) {
                lastTry = Date.now();
                goNeft('/neftlenin/from_battle');
                await sleep(1200);
                if (neftReady()) { await sleep(400); return true; }
            }
        }
        return false;
    }

    // ============================================================
    //  ГЛАВНЫЙ ЦИКЛ
    // ============================================================
    async function runLoop() {
        if (isRunning) return;
        isRunning = true;
        updateStartBtn();
        log('🚀 Запущено');

        const useBilet = !!cfg.modeBilet;
        let susp = 0, maxSusp = 150, bilets = 0;
        let resets = 0, collected = 0;
        let stopMsg = null, finished = false;
        let pending = null;            // { step, cnt } — награда последнего нападения, засчитываем когда шаг вырос
        let sameStep = 0, fightStuck = 0, coolTries = 0, suspRetries = 0, weakTries = 0;
        let questViewed = null;        // вентиль, на котором уже открыли окно предыстории квеста
        let guard = 0;

        // довести подозрительность до уровня, при котором действие ценой cost помещается в предел
        // С Лабубой действия подозрительность не добавляют — там ничего не сбрасываем.
        const ensure = async cost => {
            while (isRunning && useBilet && susp + cost > maxSusp) {
                if (bilets < RESET_COST) { stopMsg = 'Партбилеты закончились. Мёд не тратим — остановлено.'; return false; }
                // Только партбилет (одиночный сброс), мёд не трогаем никогда.
                // Сброс шлём прямым запросом, а не через NeftLenin.reset(): та молча ничего не делает,
                // если любая кнопка сброса на странице помечена disabled.
                const r = await api('reset', { type: RESET_TYPE_BILET });
                if (!r.result) { stopMsg = 'Сброс подозрительности не удался: ' + (plain(r.error) || 'нет ответа'); return false; }
                // шкалу подозрительности и счётчик партбилетов на экране обновляет сама игра — как после её кнопки
                try { if (!r.return_url) W.NeftLenin.init(r); } catch (e) {}
                susp = Number(r.suspicion) || 0;
                if (r.partbilet != null) bilets = Number(r.partbilet) || 0; else bilets -= RESET_COST;
                resets++;
                log(`🎫 Сброс партбилетом → подозрительность ${susp}, партбилетов ${bilets}`);
                await sleep(400);
            }
            return isRunning;
        };

        while (isRunning && guard < 3000) {
            guard++;

            const t = await getState();
            if (!isRunning) break;
            const ru = String(t.return_url || '');

            // в бою — добиваем (групповой) или ждём (дуэль)
            if (ru.indexOf('/fight/') !== -1) {
                if (++fightStuck > FIGHT_STUCK_STOP) { stopMsg = 'Не получается выйти из боя.'; break; }
                setStatus('В бою…');
                if (isGroupFightUrl(ru)) await finishGroupFight(); else await sleep(DUEL_DELAY);
                continue;
            }
            fightStuck = 0;

            // дальше работаем кнопками игры — нужна открытая страница нефтепровода
            if (t.step != null && !(await ensureNeftPage())) { stopMsg = 'Не удалось открыть страницу Нефтепровода.'; break; }
            if (!isRunning) break;

            if (t.step == null) {
                stopMsg = ru ? 'Игра перенаправила на другую страницу (сессия?).' : (plain(t.error) || 'Игра не ответила.');
                break;
            }

            const step = Number(t.step);
            const stepMax = Number(t.stepMax) || 30;
            susp = Number(t.suspicion) || 0;
            maxSusp = Number(t.maxsuspicion) || 150;
            bilets = Number(t.partbilet) || 0;

            // учёт последнего нападения: шаг вырос — награда наша; не вырос — возможно, проигрыш
            if (pending) {
                if (step > pending.step) { collected += pending.cnt; sameStep = 0; }
                else if (++sameStep >= SAME_STEP_STOP) { stopMsg = `Вентиль ${step} не проходится ${SAME_STEP_STOP} раза подряд — возможно, проигрыш.`; break; }
                // с Лабубой нападение подозрительность не добавляет; выросла — Лабуба не работает
                if (!useBilet && susp > pending.susp) { stopMsg = 'Подозрительность растёт — Лабуба не активна.'; break; }
                pending = null;
            }

            if (step > stepMax) {
                if (guard === 1) stopMsg = 'Нефтепровод сегодня уже пройден.';
                else finished = true;
                break;
            }

            let isX2 = false;
            const info = () => `${t.typeStep === 'b' ? 'Ленин' : 'Вентиль ' + step + '/' + stepMax}${isX2 ? ' · Х2' : ''} · собрано ${collected} · подозрительность ${susp}` + (useBilet ? ` · партбилетов ${bilets}` : '');

            // ---------- КВЕСТ ----------
            if (t.typeStep === 'm') {
                const price = (t.price_gamble || []).map(Number);
                const ms = Number(t.mission_step);
                setStatus(info() + ' · квест');
                if (!t.game) {
                    if (Number(t.timer) > 0) {
                        // ожидание 10 минут бывает только без Лабубы — пропускаем за подозрительность
                        if (!useBilet) { stopMsg = 'Квест требует ожидания. Похоже, Лабуба не активна.'; break; }
                        if (!(await ensure(COST_SKIP_WAIT))) break;
                        const s = await gameCall('skipMission');   // «Выполнить мгновенно»
                        if (!s || !s.result) { stopMsg = 'Не удалось пропустить ожидание квеста: ' + (plain(s && s.error) || 'нет ответа'); break; }
                    } else if (questViewed !== step) {
                        questViewed = step;
                        await gameCall('viewPreMission');          // «Начать задание» — окно с предысторией
                    } else {
                        const pm = await gameCall('viewPreMission2');   // кнопка в окне предыстории — квест начинается
                        if (!pm || !pm.result) { stopMsg = 'Не удалось начать квест: ' + (plain(pm && pm.error) || 'нет ответа'); break; }
                    }
                } else if (ms === 0 || ms === 5) {
                    // 0 — бросок проигран, 5 — все четыре выиграны. В обоих случаях идём дальше.
                    if (!(await ensure(ms === 5 ? 0 : (price[0] || 60)))) break;
                    const n = await gameCall('nextStep');
                    if (!n || !n.result) {
                        if (useBilet && isSuspError(n) && ++suspRetries <= 5) { susp = maxSusp; continue; }
                        stopMsg = 'Не удалось выйти из квеста: ' + (plain(n && n.error) || 'нет ответа'); break;
                    }
                    suspRetries = 0;
                    log(`🎲 Вентиль ${step}: квест ${ms === 5 ? 'выигран' : 'проигран'} → дальше`);
                    await sleep(NEXT_DELAY - QUEST_DELAY);
                } else {
                    const pl = await gameCall('play');             // бросок кубика
                    if (!pl || !pl.result) { stopMsg = 'Бросок в квесте не удался: ' + (plain(pl && pl.error) || 'нет ответа'); break; }
                }
                await sleep(QUEST_DELAY);
                continue;
            }

            // ---------- БОЕВОЙ ШАГ (дуэль / групповой / босс) ----------
            // Лечимся в начале КАЖДОГО боевого шага: игра проверяет здоровье уже на «Атаковать»,
            // а после прошлого боя его может остаться меньше порога. При полном здоровье лечение ничего не тратит.
            try { await restoreHP(); } catch (e) {}

            const p = (await gameCall('viewPrize')) || {};         // «Атаковать» — окно с наградой патруля
            if (!p.result || !p.data) {
                if (isTooOften(p) && ++coolTries <= COOLDOWN_TRIES) { setStatus(info() + ' · ждём кулдаун'); await sleep(5000); continue; }
                if (isWeak(p) && ++weakTries <= WEAK_TRIES) { setStatus(info() + ' · лечимся'); await healAndWait(); continue; }
                stopMsg = 'Не удалось посмотреть награду: ' + (plain(p.error) || 'нет ответа'); break;
            }
            const ev = p.eventNeftlenin || null;
            const cls = ev && ev.class;
            const gameMax = ev ? (Number(ev.max) || 0) : 0;
            // порог не выше максимума, который игра сама называет для этого шага; 0 — бьём любого
            isX2 = gameMax > normalMaxForStep(step, t.typeStep);
            const want = Math.min((isX2 ? thresholdX2ForStep(step, t.typeStep) : thresholdForStep(step, t.typeStep)) || 0, gameMax);
            let cnt = rewardCount(p.data, cls);
            susp = Number(p.suspicion) || 0;
            let rr = 0;

            while (isRunning && cnt < want && rr < MAX_REROLLS) {
                if (!(await ensure(COST_ESCAPE))) break;
                const before = susp;
                const e = (await gameCall('escape')) || {};        // «Другой патруль»
                if (!e.result || !e.data) {
                    if (useBilet && isSuspError(e) && ++suspRetries <= 5) { susp = maxSusp; continue; }
                    if (isWeak(e) && ++weakTries <= WEAK_TRIES) { setStatus(info() + ' · лечимся'); await healAndWait(); continue; }
                    stopMsg = 'Не удалось сменить патруль: ' + (plain(e.error) || 'нет ответа'); break;
                }
                suspRetries = 0;
                susp = Number(e.suspicion) || 0;
                cnt = rewardCount(e.data, cls);
                rr++;
                if (!useBilet && susp > before) { stopMsg = 'Подозрительность растёт — Лабуба не активна.'; break; }
                setStatus(info() + ` · награда ${cnt}/${want}, перебор ${rr}`);
                await sleep(REROLL_DELAY);
            }
            if (stopMsg || !isRunning) break;
            if (cnt < want) { stopMsg = `Вентиль ${step}: за ${MAX_REROLLS} переборов награда ${want} так и не выпала.`; break; }

            if (!(await ensure(COST_ATTACK))) break;
            log(`⚔️ Вентиль ${step}: награда ${cnt}${want ? ' ≥ ' + want : ''} (переборов ${rr}) → НАПАСТЬ`);
            setStatus(info() + ` · награда ${cnt}, нападаю`);
            try { await restoreHP(); } catch (e) {}

            const a = (await gameCall('attack')) || {};            // «Напасть» — игра сама открывает страницу боя
            if (!a.return_url) {
                if (isTooOften(a) && ++coolTries <= COOLDOWN_TRIES) { setStatus(info() + ' · ждём кулдаун'); await sleep(5000); continue; }
                if (useBilet && isSuspError(a) && ++suspRetries <= 5) { continue; }  // на следующем круге ensure сбросит
                if (isWeak(a) && ++weakTries <= WEAK_TRIES) { setStatus(info() + ' · лечимся'); await healAndWait(); continue; }
                stopMsg = 'Не удалось напасть: ' + (plain(a.error || a.alertbox) || 'нет ответа'); break;
            }
            coolTries = 0; suspRetries = 0; weakTries = 0;
            pending = { step: step, cnt: cnt, susp: susp };

            if (isGroupFightUrl(a.return_url)) { await sleep(700); await finishGroupFight(); }
            else {
                // дуэль решается сразу: показываем страницу боя и возвращаемся на трубу
                await sleep(DUEL_DELAY);
                goNeft('/neftlenin/');
                await waitNeftReady();
            }
        }

        const wasStoppedByUser = !isRunning && !stopMsg && !finished;
        isRunning = false;
        updateStartBtn();

        const tail = `Собрано: ${collected}.` + (useBilet ? ` Сбросов партбилетами: ${resets}.` : '');
        if (finished) {
            log('🏁 Нефтепровод пройден. ' + tail);
            setStatus('Нефтепровод пройден. ' + tail);
            // после полного прохождения сбрасываем настройки (не храним конфиг навсегда) — как в Крысах
            cfg = JSON.parse(JSON.stringify(DEFAULT_CFG));
            saveCfg();
            fillPanelFromCfg();
        } else if (stopMsg) {
            log('⛔ ' + stopMsg + ' ' + tail);
            setStatus('Остановлено: ' + stopMsg + ' ' + tail);
        } else {
            log('⏹️ Остановлено. ' + tail);
            setStatus('Остановлено. ' + tail);
        }

        // обновляем картинку нефтепровода и только потом показываем алерт, чтобы его не смахнуло ре-рендером
        if (onNeft()) { goNeft('/neftlenin/'); await sleep(1500); }
        if (finished) gameAlert('🛢️ Готово', 'Нефтепровод пройден. ' + tail);
        else if (stopMsg && !wasStoppedByUser) gameAlert('🛢️ Остановлено', stopMsg + ' ' + tail);
    }

    function stopSearch() { isRunning = false; updateStartBtn(); }

    // ============================================================
    //  UI
    // ============================================================
    const PANEL_ID = 'mw-neftsearch-panel';
    // Фон и рамку панели не задаём сами: класс игры block-bordered даёт тот же вид,
    // что у соседних блоков («Эксклюзивный артефакт», «Броневичок вождя»).

    // два взаимоисключающих режима: id галочки -> поле в cfg
    const MODE_CFG = {
        'mw-ns-labubu': 'modeLabubu',
        'mw-ns-bilet':  'modeBilet'
    };
    const MODE_IDS = Object.keys(MODE_CFG);

    function injectStyles() {
        if (document.getElementById('mw-neftsearch-style')) return;
        const css = `
            #${PANEL_ID}{margin:10px 0 0;font:12px Tahoma,Arial,sans-serif;color:#5a3d12;clear:both}
            #${PANEL_ID} .mw-ns-title{font-weight:bold;font-size:13px;color:#975d17;cursor:pointer;user-select:none}
            #${PANEL_ID} .mw-ns-arrow{display:inline-block;width:12px;font-size:10px}
            #${PANEL_ID} .mw-ns-body{margin-top:8px}
            #${PANEL_ID} .mw-ns-modes{display:flex;gap:14px;margin-bottom:10px;justify-content:center}
            #${PANEL_ID} .mw-ns-mode{display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;width:180px}
            #${PANEL_ID} .mw-ns-mode img{width:48px;height:48px;object-fit:contain}
            #${PANEL_ID} .mw-ns-mode label{cursor:pointer;line-height:1.2}
            #${PANEL_ID} .mw-ns-desc{font-size:11px;font-style:italic;color:#7a5a20;margin-bottom:10px;text-align:left}
            #${PANEL_ID} .mw-ns-cols{display:flex;gap:24px;justify-content:center;align-items:flex-start;margin-bottom:10px}
            #${PANEL_ID} .mw-ns-col{flex:0 1 270px}
            #${PANEL_ID} .mw-ns-col-title{font-weight:bold;text-align:center;margin-bottom:6px;height:18px;line-height:18px}
            #${PANEL_ID} .mw-ns-col-title img{width:22px;height:22px;vertical-align:middle;margin:-4px 0 -2px}
            #${PANEL_ID} .mw-ns-ranges{display:grid;grid-template-columns:auto 60px;gap:5px 8px;align-items:center}
            #${PANEL_ID} .mw-ns-ranges span{text-align:left}
            #${PANEL_ID} .mw-ns-ranges input{width:54px;height:22px;text-align:center;justify-self:center;border:1px solid #c9a86a;border-radius:3px}
            #${PANEL_ID} .mw-ns-save-row{text-align:center;margin-bottom:8px}
            #${PANEL_ID} .mw-ns-save-note{display:none;margin-top:5px;font-size:11px;color:#3f7a20}
            #${PANEL_ID} .mw-ns-btn{display:inline-block;padding:5px 14px;border:1px solid #905b06;border-radius:4px;background:#f0c060;
                color:#5a3d12;font-weight:bold;cursor:pointer;font-size:12px}
            #${PANEL_ID} .mw-ns-btn:hover{background:#e8b040}
            #${PANEL_ID} .mw-ns-start-btn{display:block;width:100%;box-sizing:border-box;text-align:center;
                padding:9px 0;font-size:14px;background:#e0a020}
            #${PANEL_ID} .mw-ns-start-btn:hover{background:#d49010}
            #${PANEL_ID} .mw-ns-status{margin-top:8px;font-size:11px;color:#5a3d12;text-align:center;min-height:14px}
        `;
        const st = document.createElement('style');
        st.id = 'mw-neftsearch-style'; st.textContent = css;
        document.head.appendChild(st);
    }

    function buildPanel() {
        return $(`
            <div id="${PANEL_ID}" class="block-bordered css">
                <div class="mw-ns-title" id="mw-ns-toggle"><span class="mw-ns-arrow" id="mw-ns-arrow">▼</span> 🛢️ Поиск наград в Нефтепроводе</div>
                <div class="mw-ns-body" id="mw-ns-body">
                    <div class="mw-ns-modes">
                        <div class="mw-ns-mode">
                            <img src="/@/images/loc/buba/bubas/53.png" alt="Лабуба">
                            <label><input type="checkbox" id="mw-ns-labubu"> Проходить с активной Лабубой</label>
                        </div>
                        <div class="mw-ns-mode">
                            <img src="/@/images/obj/item33.png" alt="Партбилеты">
                            <label><input type="checkbox" id="mw-ns-bilet"> Проходить за партбилеты</label>
                        </div>
                    </div>
                    <div class="mw-ns-desc">Собирает <span class="bullet"><i></i><b>пули</b></span>, <span class="sparkles"><i></i><b>искры</b></span> и <span class="snowflake"><i></i><b>снежинки</b></span> по указанным значениям. Пусто или 0 — патруль не перебирается. Мёд не тратится никогда. Когда акции Х2 нет — настраивайте левую колонку, когда идёт Х2 — правую.</div>
                    <div class="mw-ns-cols">
                        <div class="mw-ns-col">
                            <div class="mw-ns-col-title">Обычные значения</div>
                            <div class="mw-ns-ranges">
                                <span>Вентили 1–7 (макс 2):</span>   <input type="number" id="mw-ns-r1"   min="0" max="2">
                                <span>Вентили 8–14 (макс 3):</span>  <input type="number" id="mw-ns-r8"   min="0" max="3">
                                <span>Вентили 15–22 (макс 4):</span> <input type="number" id="mw-ns-r16"  min="0" max="4">
                                <span>Вентили 23–29 (макс 5):</span> <input type="number" id="mw-ns-r23"  min="0" max="5">
                                <span>Ленин (макс 18):</span>        <input type="number" id="mw-ns-boss" min="0" max="18">
                            </div>
                        </div>
                        <div class="mw-ns-col">
                            <div class="mw-ns-col-title">При <img src="/@/images/s/may2014/x2.png" alt="Х2" title="При акции Х2"></div>
                            <div class="mw-ns-ranges">
                                <span>Вентили 1–7 (макс 3):</span>    <input type="number" id="mw-ns-x1"    min="0" max="3">
                                <span>Вентиль 8 (макс 4):</span>      <input type="number" id="mw-ns-x8"    min="0" max="4">
                                <span>Вентили 9–14 (макс 8):</span>   <input type="number" id="mw-ns-x9"    min="0" max="8">
                                <span>Вентили 15–18 (макс 10):</span> <input type="number" id="mw-ns-x15"   min="0" max="10">
                                <span>Вентили 20–21 (макс 15):</span> <input type="number" id="mw-ns-x19"   min="0" max="15">
                                <span>Вентили 23–29 (макс 21):</span> <input type="number" id="mw-ns-x23"   min="0" max="21">
                                <span>Ленин (макс 56):</span>         <input type="number" id="mw-ns-xboss" min="0" max="56">
                            </div>
                        </div>
                    </div>
                    <div class="mw-ns-save-row">
                        <div class="mw-ns-btn" id="mw-ns-save">💾 Сохранить</div>
                        <div class="mw-ns-save-note" id="mw-ns-save-note">Настройки сохранены</div>
                    </div>
                    <div class="mw-ns-btn mw-ns-start-btn" id="mw-ns-start">🚀 Запустить</div>
                    <div class="mw-ns-status" id="mw-ns-status"></div>
                </div>
            </div>
        `);
    }

    function setStatus(text) {
        statusText = text || '';
        $('#mw-ns-status').text(statusText);
    }

    function applyCollapsed(collapsed) {
        $('#mw-ns-body').toggle(!collapsed);
        $('#mw-ns-arrow').text(collapsed ? '▶' : '▼');
    }

    function fillPanelFromCfg() {
        MODE_IDS.forEach(id => $('#' + id).prop('checked', !!cfg[MODE_CFG[id]]));
        RANGE_KEYS.forEach(k => $('#mw-ns-' + k).val(cfg.ranges[k] || ''));
        X2_KEYS.forEach(k => $('#mw-ns-' + k).val(cfg.x2[k] || ''));
        $('#mw-ns-status').text(statusText);
        applyCollapsed(panelCollapsed);
    }

    function readPanelToCfg() {
        MODE_IDS.forEach(id => { cfg[MODE_CFG[id]] = $('#' + id).prop('checked'); });
        const num = k => {
            const $e = $('#mw-ns-' + k);
            let v = parseInt($e.val(), 10) || 0;
            if (v < 0) v = 0;
            if (v > FIELD_MAX[k]) v = FIELD_MAX[k];   // не больше максимума диапазона
            $e.val(v || '');
            return v;
        };
        RANGE_KEYS.forEach(k => { cfg.ranges[k] = num(k); });
        X2_KEYS.forEach(k => { cfg.x2[k] = num(k); });
    }

    function showSaveNote() {
        const $note = $('#mw-ns-save-note');
        $note.show();
        clearTimeout(showSaveNote._t);
        showSaveNote._t = setTimeout(() => $note.hide(), 1800);
    }

    function updateStartBtn() { $('#mw-ns-start').text(isRunning ? '⏹️ Стоп' : '🚀 Запустить'); }

    function bindPanel() {
        const $panel = $('#' + PANEL_ID);
        if (!$panel.length || $panel.data('mwBound')) return;
        $panel.data('mwBound', true);

        // сворачивание панели по клику на заголовок
        $panel.on('click', '#mw-ns-toggle', () => { panelCollapsed = !panelCollapsed; applyCollapsed(panelCollapsed); });

        // взаимоисключающие галочки: активна максимум одна
        $panel.on('change', MODE_IDS.map(id => '#' + id).join(','), function () {
            if (this.checked) MODE_IDS.forEach(other => { if (other !== this.id) $('#' + other).prop('checked', false); });
        });

        // ограничение ввода по максимуму диапазона
        $panel.on('input', '.mw-ns-ranges input', function () {
            const k = this.id.replace('mw-ns-', '');
            const v = parseInt(this.value, 10);
            if (!isNaN(v) && v > FIELD_MAX[k]) this.value = FIELD_MAX[k];
        });

        $panel.on('click', '#mw-ns-save', () => { readPanelToCfg(); saveCfg(); showSaveNote(); });

        $panel.on('click', '#mw-ns-start', () => {
            if (isRunning) { stopSearch(); return; }
            readPanelToCfg(); saveCfg();
            if (MODE_IDS.some(id => cfg[MODE_CFG[id]])) runLoop();
            else setStatus('Отметь режим: с Лабубой или за партбилеты.');
        });
    }

    // блок кнопок сброса подозрительности — панель ставим сразу под ним, над «Эксклюзивным артефактом»
    function getAnchor() { return document.querySelector('#content .pipeline-actions'); }

    function ensurePanel() {
        if (!onNeft() || !W.NeftLenin) return;
        if (document.getElementById(PANEL_ID)) { bindPanel(); return; }
        const anchor = getAnchor();
        if (!anchor) return;

        injectStyles();
        $(anchor).after(buildPanel());
        fillPanelFromCfg();
        bindPanel();
        updateStartBtn();
        log('Панель готова');
    }

    // ============================================================
    //  ОТСЛЕЖИВАНИЕ СТРАНИЦЫ
    // ============================================================
    function init() {
        observer = new MutationObserver(() => { if (onNeft()) ensurePanel(); });
        observer.observe(document.body, { childList: true, subtree: true });
        setInterval(() => { if (onNeft()) ensurePanel(); }, 1000);
        if (onNeft()) ensurePanel();
        console.log('[NeftSearch] v1.0 загружен');
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();

(function () {
    'use strict';

    const UI_ID = 'mw-chest-controls';
    const REQUEST_DELAY = 20;

    let lastUrl = location.href;

    console.log('[Box22] Скрипт запущен');


    // =========================================================
    // Проверяем страницу
    // =========================================================

    function onMeetingsPage() {
        return location.pathname === '/meetings/' ||
               location.pathname.startsWith('/meetings/');
    }


    // =========================================================
    // Задержка
    // =========================================================

    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }


    // =========================================================
    // Один запрос getChest
    //
    // Ответ НЕ читаем и НЕ проверяем.
    // =========================================================

    function sendChestRequest() {

        return fetch('/meetings/', {
            method: 'POST',
            credentials: 'include',

            headers: {
                'Accept': 'application/json, text/javascript, */*; q=0.01',
                'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                'X-Requested-With': 'XMLHttpRequest'
            },

            body: 'action=getChest&chId=0&__ajax=1&return_url=%2Fmeetings%2F&ajax=1'
        });

    }


    // =========================================================
    // Ищем первый span с количеством
    //
    // <div class="tip">
    //     <span>10</span>
    //     ...
    // </div>
    // =========================================================

    function findTipValue() {

        const tip = document.querySelector(
            '.column.achievement.rich .tip'
        );

        if (!tip) {
            return null;
        }

        return tip.querySelector(':scope > span');
    }


    // =========================================================
    // Обновляем число награды
    // =========================================================

    function updateTipValue(input) {

        const tipValue = findTipValue();

        if (!tipValue || !input) {
            return;
        }


        // Запоминаем исходное значение только один раз
        if (!tipValue.dataset.baseValue) {

            const originalValue =
                parseInt(tipValue.textContent.trim(), 10);

            if (!Number.isFinite(originalValue)) {
                return;
            }

            tipValue.dataset.baseValue =
                originalValue;
        }


        let count =
            parseInt(input.value, 10);


        if (!Number.isFinite(count) || count < 1) {
            count = 1;
        }


        const baseValue =
            parseInt(tipValue.dataset.baseValue, 10);


        tipValue.textContent =
            baseValue * count;
    }


    // =========================================================
    // Массовая отправка
    //
    // Запросы:
    //
    // 1 -> 20 мс -> 2 -> 20 мс -> 3 ...
    //
    // Ответы вообще не читаются.
    // =========================================================

    async function executeRequests(
        count,
        button,
        status
    ) {

        button.disabled = true;

        status.textContent = 'Запуск...';

        console.log(
            '[Box22] Запускаю запросы:',
            count
        );


        for (let i = 0; i < count; i++) {

            try {

                // Отправляем запрос
                sendChestRequest();

            } catch (error) {

                // Ошибку fetch не останавливаем,
                // просто идём дальше
                console.error(
                    '[Box22] Ошибка отправки:',
                    error
                );
            }


            // Показываем только прогресс,
            // никакой проверки ответа нет
            status.textContent =
                `${i + 1}/${count}`;


            // 20 мс до следующего запроса
            if (i < count - 1) {
                await sleep(REQUEST_DELAY);
            }
        }


        button.disabled = false;


        status.textContent =
            `Готово: ${count}`;


        console.log(
            `[Box22] Завершено: ${count} запросов`
        );


        updateTipValue(
            document.getElementById('mw-chest-count')
        );
    }


    // =========================================================
    // Создание интерфейса
    // =========================================================

    function createInterface() {

        if (!onMeetingsPage()) {
            return;
        }


        if (document.getElementById(UI_ID)) {
            return;
        }


        const box =
            document.querySelector('img.box-22');


        if (!box) {
            return;
        }


        console.log(
            '[Box22] Найден box22'
        );


        // =====================================================
        // Родитель картинки
        // =====================================================

        const boxParent =
            box.parentElement;


        if (!boxParent) {
            return;
        }


        // Делаем родителя точкой отсчёта
        const oldPosition =
            getComputedStyle(boxParent).position;


        if (oldPosition === 'static') {
            boxParent.style.position =
                'relative';
        }


        // =====================================================
        // Панель
        // =====================================================

        const wrapper =
            document.createElement('div');


        wrapper.id =
            UI_ID;


        wrapper.style.cssText = `
            display: inline-flex !important;

            flex-direction: row !important;

            align-items: center !important;

            gap: 4px !important;

            height: 30px !important;

            box-sizing: border-box !important;

            padding: 3px 4px !important;

            margin: 0 !important;

            background: #333 !important;

            border: 1px solid #aaa !important;

            border-radius: 6px !important;

            position: absolute !important;

            z-index: 100000 !important;

            box-shadow:
                0 1px 3px rgba(0, 0, 0, .45) !important;

            white-space: nowrap !important;

            transform: translateY(-50%) !important;
        `;


        // =====================================================
        // Поле количества
        // =====================================================

        const input =
            document.createElement('input');


        input.id =
            'mw-chest-count';


        input.type =
            'number';


        input.min =
            '1';


        input.max =
            '10000';


        input.value =
            '1';


        input.title =
            'Количество ящиков';


        input.style.cssText = `
            width: 38px !important;

            height: 22px !important;

            box-sizing: border-box !important;

            padding: 1px 3px !important;

            margin: 0 !important;

            border: 1px solid #999 !important;

            border-radius: 4px !important;

            background: #fff !important;

            color: #111 !important;

            text-align: center !important;

            font-size: 12px !important;

            outline: none !important;
        `;


        // =====================================================
        // Кнопка
        // =====================================================

        const button =
            document.createElement('button');


        button.id =
            'mw-chest-start';


        button.type =
            'button';


        button.textContent =
            'Купить ящики';


        button.title =
            'Купить указанное количество ящиков';


        button.style.cssText = `
            display: inline-block !important;

            width: auto !important;

            height: 22px !important;

            box-sizing: border-box !important;

            margin: 0 !important;

            padding: 1px 7px !important;

            border: 1px solid #aaa !important;

            border-radius: 4px !important;

            background: #444 !important;

            color: #fff !important;

            font-size: 11px !important;

            line-height: 18px !important;

            cursor: pointer !important;

            white-space: nowrap !important;

            text-shadow:
                0 1px 1px #000 !important;
        `;


        // =====================================================
        // Hover
        // =====================================================

        button.addEventListener(
            'mouseenter',
            function () {

                if (!button.disabled) {
                    button.style.background = '#555';
                }

            }
        );


        button.addEventListener(
            'mouseleave',
            function () {

                button.style.background = '#444';

            }
        );


        // =====================================================
        // Статус
        // =====================================================

        const status =
            document.createElement('span');


        status.id =
            'mw-chest-status';


        status.style.cssText = `
            color: #fff !important;

            font-size: 10px !important;

            white-space: nowrap !important;

            margin-left: 2px !important;
        `;


        // =====================================================
        // Изменение количества
        // =====================================================

        input.addEventListener(
            'input',
            function () {

                updateTipValue(input);

            }
        );


        // =====================================================
        // Кнопка "Купить ящики"
        // =====================================================

        button.addEventListener(
            'click',
            async function (event) {

                event.preventDefault();
                event.stopPropagation();


                const count =
                    parseInt(
                        input.value,
                        10
                    );


                if (
                    !Number.isFinite(count) ||
                    count < 1
                ) {

                    status.textContent =
                        'Укажи число';

                    return;
                }


                if (count > 10000) {

                    status.textContent =
                        'Макс. 10000';

                    return;
                }


                await executeRequests(
                    count,
                    button,
                    status
                );

            },
            true
        );


        // =====================================================
        // Собираем панель
        // =====================================================

        wrapper.appendChild(input);

        wrapper.appendChild(button);

        wrapper.appendChild(status);


        // =====================================================
        // Добавляем панель в родителя box22
        // Сам box22 НЕ перемещаем
        // =====================================================

        boxParent.appendChild(
            wrapper
        );


        // =====================================================
        // Позиционируем панель слева от картинки
        // =====================================================

        function positionPanel() {

            const boxRect =
                box.getBoundingClientRect();

            const parentRect =
                boxParent.getBoundingClientRect();


            const panelWidth =
                wrapper.offsetWidth;


            // Слева от box22
            wrapper.style.left =
                (
                    boxRect.left -
                    parentRect.left -
                    panelWidth -
                    6
                ) + 'px';


            // По центру высоты box22
            wrapper.style.top =
                (
                    boxRect.top -
                    parentRect.top +
                    boxRect.height / 2
                ) + 'px';
        }


        requestAnimationFrame(
            positionPanel
        );


        window.addEventListener(
            'resize',
            positionPanel
        );


        // =====================================================
        // Первоначальное значение
        // =====================================================

        updateTipValue(input);


        console.log(
            '[Box22] Панель установлена слева от box22'
        );
    }


    // =========================================================
    // Проверка страницы
    // =========================================================

    function checkPage() {

        if (location.href !== lastUrl) {

            console.log(
                '[Box22] URL изменился:',
                lastUrl,
                '->',
                location.href
            );


            lastUrl =
                location.href;


            const oldUI =
                document.getElementById(UI_ID);


            if (oldUI) {
                oldUI.remove();
            }
        }


        createInterface();
    }


    // =========================================================
    // MutationObserver
    // =========================================================

    const observer =
        new MutationObserver(
            function () {
                checkPage();
            }
        );


    observer.observe(
        document.documentElement,
        {
            childList: true,
            subtree: true
        }
    );


    // =========================================================
    // History API
    // =========================================================

    const originalPushState =
        history.pushState;


    const originalReplaceState =
        history.replaceState;


    history.pushState =
        function () {

            const result =
                originalPushState.apply(
                    this,
                    arguments
                );


            setTimeout(
                checkPage,
                50
            );


            return result;
        };


    history.replaceState =
        function () {

            const result =
                originalReplaceState.apply(
                    this,
                    arguments
                );


            setTimeout(
                checkPage,
                50
            );


            return result;
        };


    window.addEventListener(
        'popstate',
        function () {

            setTimeout(
                checkPage,
                50
            );

        }
    );


    // =========================================================
    // Периодическая проверка
    // =========================================================

    setInterval(
        checkPage,
        500
    );


    // =========================================================
    // Первая проверка
    // =========================================================

    checkPage();

})();


//табличка со временем на котором таймер колы


(function () {
    "use strict";

    const TIMER_ID = "moswar-cola-timer";

    function findCola() {
        const elements = document.querySelectorAll(".help .data .brown");

        for (const el of elements) {
            const text = el.textContent.trim();

            if (text.includes("Искуственная Кола")) {
                return text;
            }
        }

        return null;
    }

    function getEndTime(text) {
        const match = text.match(
            /до\s+(\d{1,2})\.(\d{1,2})\.(\d{4})\s+(\d{1,2}):(\d{2})/
        );

        if (!match) {
            return null;
        }

        const day = Number(match[1]);
        const month = Number(match[2]);
        const year = Number(match[3]);
        const hours = Number(match[4]);
        const minutes = Number(match[5]);

        return new Date(
            year,
            month - 1,
            day,
            hours,
            minutes,
            0
        ).getTime();
    }

    function createTimer() {
        let timer = document.getElementById(TIMER_ID);

        if (timer) {
            return timer;
        }

        timer = document.createElement("div");
        timer.id = TIMER_ID;

        timer.style.cssText = `
            position: fixed;
            left: 10px;
            bottom: 10px;
            z-index: 2147483647;
            display: flex;
            align-items: center;
            gap: 6px;
            padding: 5px 9px;
            background: rgb(255, 227, 179);
            border: 2px solid rgb(240, 114, 53);
            border-radius: 8px;
            color: #000;
            font-family: Arial, sans-serif;
            font-size: 14px;
            font-weight: bold;
            box-sizing: border-box;
            pointer-events: none;
        `;

        timer.innerHTML = `
            <img
                src="/@/images/obj/eliksir_hp50_ultimate.png"
                style="
                    width: 20px;
                    height: 20px;
                    object-fit: contain;
                    display: block;
                "
            >
            <span id="moswar-cola-countdown">--:--:--</span>
        `;

        document.body.appendChild(timer);

        return timer;
    }

    function removeTimer() {
        const timer = document.getElementById(TIMER_ID);

        if (timer) {
            timer.remove();
        }
    }

    function formatTime(ms) {
        if (ms <= 0) {
            return "00:00:00";
        }

        const totalSeconds = Math.floor(ms / 1000);

        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        return (
            String(hours).padStart(2, "0") +
            ":" +
            String(minutes).padStart(2, "0") +
            ":" +
            String(seconds).padStart(2, "0")
        );
    }

    function checkCola() {
        const colaText = findCola();

        if (!colaText) {
            removeTimer();
            return;
        }

        const endTime = getEndTime(colaText);

        if (!endTime) {
            removeTimer();
            return;
        }

        const remaining = endTime - Date.now();

        if (remaining <= 0) {
            removeTimer();
            return;
        }

        const timer = createTimer();
        const countdown = timer.querySelector("#moswar-cola-countdown");

        if (countdown) {
            countdown.textContent = formatTime(remaining);
        }
    }

    function start() {
        checkCola();

        setInterval(checkCola, 1000);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start, {
            once: true
        });
    } else {
        start();
    }
})();



/// борьба с алертами вроде как
(function () {
    'use strict';

    let timer = null;
    let lastPath = "";

    function work() {
        document.querySelectorAll("div.alert").forEach(alert => {

            if (![...alert.classList].some(c => /^alert\d+$/.test(c)))
                return;

            if (alert.dataset.autoClosed)
                return;

            alert.dataset.autoClosed = "1";

            setTimeout(() => {
                if (alert.isConnected)
                    closeAlert(alert.querySelector(".close-cross") || alert);
            }, 1000);
        });
    }

    setInterval(() => {

        if (location.pathname === lastPath)
            return;

        lastPath = location.pathname;

        if (timer) {
            clearInterval(timer);
            timer = null;
        }

        if (location.pathname === "/butovo/") {
            timer = setInterval(work, 300);
        }

    }, 200);

})();

/////проценты в странах для визуала
function showCountryPercent() {
    const select = document.getElementById("travel-2-country");
    if (!select) return;

    [...select.options].forEach(option => {
        if (option.dataset.percentDone) return;

        const match = option.text.match(/(\d+)\s*\/\s*(\d+)/);
        if (!match) return;

        const current = Number(match[1]);
        const max = Number(match[2]);

        const left = ((max - current) / max) * 100;

        let icon;
        if (left <= 3) {
            icon = "🔴";
        } else if (left <= 10) {
            icon = "🟢";
        } else {
            icon = "🔵";
        }

        option.text += ` ${icon}${left.toFixed(1)}%`;
        option.dataset.percentDone = "1";
    });
}

// Первый запуск
showCountryPercent();

// И затем проверяем каждые полсекунды
setInterval(showCountryPercent, 500);




//// METRO RAT SEARCH НАЧАЛО
(function () {
    'use strict';

    // ============================================================
    //  КОНСТАНТЫ
    // ============================================================

    // Картинка награды, КОЛИЧЕСТВО которой сравниваем с порогом.
    const REWARD_IMG = '/@/images/obj/sparkles.png';
/*     '/@/images/obj/bullets.png', */

    const MAX_LEVEL    = 40;    // последний спуск
    const TRACK_DELAY  = 1400;   // пауза после "Выследить" (даём прогрузиться награде)
    const LEAVE_DELAY  = 1500;  // короткая пауза после "Убежать", без долгого ожидания кулдауна
    const FIGHT_DELAY  = 1000;  // пауза после "Напасть" (бой стартует)
    const ELEVATOR_DELAY = 800; // пауза после лифта Харони (перекат за жетоны) — на смену монстра
    const POLL_STEP    = 150;   // шаг опроса DOM
    const POLL_TIMEOUT = 9000;  // максимум ждать элемент
    const FIGHT_STEPS  = 80;    // максимум итераций добивания боя
    const SAME_LVL_STOP = 3;    // стоп, если уровень не растёт N раз подряд (проигрыши)

    const LS_CFG = 'mw_ratsearch_cfg_v2';
    const LS_RUN = 'mw_ratsearch_run_v2'; // флаг "поиск активен" (переживает reload)

    // Диапазоны спусков → порог "≥": r1=1-9, r10=10-15, r16=16-20, r21=21-40
    const DEFAULT_CFG = {
        modeLabubu: false,   // Проходить с активной Лабубой
        modeTokens: false,   // Проходить за жетоны (взаимоисключимо с Лабубой)
        ranges: { r1: 0, r10: 0, r16: 0, r21: 0 }
    };

    // максимально допустимое значение награды по диапазонам (больше ввести нельзя)
    const RANGE_MAX = { r1: 100, r10: 100, r16: 100, r21: 100 };

    let cfg = loadCfg();
    let isRunning = false;
    let isMetroPage = false;
    let observer = null;
    let panelCollapsed = true;   // панель свёрнута по умолчанию на КАЖДОЙ загрузке (не сохраняем)

    // ============================================================
    //  ХРАНИЛИЩЕ
    // ============================================================
    function loadCfg() {
        try { const raw = localStorage.getItem(LS_CFG); if (raw) return Object.assign({}, DEFAULT_CFG, JSON.parse(raw)); } catch (e) {}
        return JSON.parse(JSON.stringify(DEFAULT_CFG));
    }
    function saveCfg() { try { localStorage.setItem(LS_CFG, JSON.stringify(cfg)); } catch (e) {} }
    function setRunFlag(v) { try { v ? localStorage.setItem(LS_RUN, '1') : localStorage.removeItem(LS_RUN); } catch (e) {} }
    function getRunFlag() { try { return localStorage.getItem(LS_RUN) === '1'; } catch (e) { return false; } }

    function thresholdForLevel(L) {
        if (L >= 21) return cfg.ranges.r21;
        if (L >= 16) return cfg.ranges.r16;
        if (L >= 10) return cfg.ranges.r10;
        return cfg.ranges.r1; // 1-9
    }

    // ============================================================
    //  ЧТЕНИЕ СОСТОЯНИЯ ИГРЫ
    // ============================================================
    function playerState() { try { return (typeof player !== 'undefined' && player) ? player.state : ''; } catch (e) { return ''; } }
    function onMetro() { return /\/metro\/?$/.test(location.pathname); }
    function onFightPage() { return /\/(alley\/)?fight\//.test(location.pathname); }
    // активен ли пост-боевой кулдаун (надёжнее всего — таймер в заголовке вкладки "[00:XX:XX] Метро")
    function metroCooldownActive() {
        if (/^\s*\[\d{1,2}:\d{2}(:\d{2})?\]/.test(document.title)) return true;
        const e = document.querySelector('#ratfight[endtime]');
        return e ? (Number(e.getAttribute('endtime')) * 1000 > Date.now()) : false;
    }
    const getTokenElevator = () => document.querySelector('[onclick*="elevatorToRatByHuntclubBadge"]');

    function getCurrentLevel() {
        for (const el of document.querySelectorAll('.holders')) {
            const m = (el.textContent || '').match(/Уровень\s+спуска:\s*(\d+)/i);
            if (m) return parseInt(m[1], 10);
        }
        return null;
    }
    const getTrackButton = () => document.querySelector('[onclick*="metroTrackRat"]');
   const getFightButton = () => {
    // Старый вариант — если у кнопки есть onclick
    const old = document.querySelector('[onclick*="metroFightRat"]');
    if (old) return old;

    // Новый вариант — кнопка без onclick, ищем по тексту
    for (const btn of document.querySelectorAll('button.button')) {
        const text = (btn.textContent || '').replace(/\s+/g, ' ').trim();

        if (text.includes('Напасть на монстра')) {
            return btn;
        }
    }

    return null;
};
    const getLeaveButton = () => document.querySelector('[onclick*="metroLeaveFightRat"]');

    // количество нужной награды у текущей крысомахи (0, если её нет)
    function getRewardCount() {

    // Старые типы наград
    for (const obj of document.querySelectorAll('.object-thumb')) {
        const img = obj.querySelector('img');
        if (!img || (img.getAttribute('src') || '') !== REWARD_IMG) continue;

        const c = obj.querySelector('.count');
        if (!c) continue;

        const n = parseInt((c.textContent || '').replace(/[^\d]/g, ''), 10);
        return isNaN(n) ? 0 : n;
    }

    // Новый тип Крысомахи — "до XX за спуск"
    const coupon = document.querySelector('.metro-sparkles-block .coupon');

    if (coupon) {
        const n = parseInt((coupon.textContent || '').replace(/[^\d]/g, ''), 10);
        return isNaN(n) ? 0 : n;
    }

    return 0;
}

    // ============================================================
    //  ХЕЛПЕРЫ
    // ============================================================
    const sleep = ms => new Promise(r => setTimeout(r, ms));

    async function waitFor(fn, timeout = POLL_TIMEOUT, interval = POLL_STEP) {
        const t0 = Date.now();
        while (Date.now() - t0 < timeout) { const v = fn(); if (v) return v; await sleep(interval); }
        return null;
    }

    function clickEl(el) {
        if (!el) return false;
        try {
            const oc = el.getAttribute && el.getAttribute('onclick');
            if (oc) { new Function(oc).call(el); return true; }
            el.click(); return true;
        } catch (e) { log('⚠️ click: ' + e.message); return false; }
    }

    function log(msg) { console.log('[RatSearch] ' + msg); }

    // алерт средствами игры (с фолбэком)
    function gameAlert(title, text) {
        try { if (typeof showAlert === 'function') { showAlert(title, text); return; } } catch (e) {}
        try { if (typeof moswar !== 'undefined' && moswar && moswar.showPopup) { moswar.showPopup(title, text, 6000); return; } } catch (e) {}
        alert(title + '\n' + text);
    }

    // гладкая навигация в метро (как в MWLB) — без полной перезагрузки
    async function goMetro() {
        try { AngryAjax.goToUrl('/metro/'); } catch (e) { location.href = '/metro/'; }
        return waitFor(() => onMetro() && getTrackButton(), POLL_TIMEOUT);
    }

    // ============================================================
    //  ДОБИВАНИЕ БОЯ — ТОЛЬКО обычные удары (способности НЕ используем)
    // ============================================================
    async function restoreHP() {
        const body = new FormData();
        body.append('action', 'restorehp');
        await fetch('/player/restorehp/', { body, method: 'POST', mode: 'cors', credentials: 'include' });
    }
    // makeTurn — частые POST attack (как в рейде), решают бой на сервере мгновенно, без таймеров хода
    async function makeTurn(count = 15) {
        for (let i = 0; i < count; i++) {
            const res = await fetch('/fight/', {
                headers: { accept: '*/*', 'content-type': 'application/x-www-form-urlencoded; charset=UTF-8', 'x-requested-with': 'XMLHttpRequest' },
                body: 'action=attack&json=1', method: 'POST', mode: 'cors', credentials: 'include'
            });
            const data = JSON.parse(await res.text());
            if (data.result === 0) break; // бой завершён
        }
    }

    const isGroupFightUrl = () => /^\/fight\/\d+\/?$/.test(location.pathname);

    // довести бой до конца: групповой — только обычные удары (makeTurn); дуэль — ждём окончания
    async function resolveFight() {
        if (isGroupFightUrl()) {
            // как в рейде: один проход makeTurn с ранним выходом при result:0; небольшой запас на добивание больших боёв
            let g = 0;
            while (isRunning && playerState() === 'fight' && g < 3) { g++; try { await makeTurn(50); } catch (e) {} }
            return playerState() !== 'fight';
        }
        for (let i = 0; i < FIGHT_STEPS; i++) {
            if (!isRunning) return false;
            if (playerState() !== 'fight') return true;
            await sleep(400);
        }
        return false;
    }

    // режим жетонов: довести до состояния "идёт встреча".
    // ≤35: лифт сразу кидает во встречу. 36-39: после лифта монстра нет — надо ещё "Выследить".
    async function tokensEnsureMonster() {
        if (getFightButton() || getLeaveButton()) return true;
        await sleep(300);
        // кулдаун → сбросить лифтом
        if (metroCooldownActive()) {
            const elev = getTokenElevator();
            if (!elev) return false;
            clickEl(elev); await sleep(ELEVATOR_DELAY);
            await waitFor(() => getFightButton() || getLeaveButton() || getTrackButton(), 4500);
            if (getFightButton() || getLeaveButton()) return true;
        }
        // встречи нет, но есть "Выследить" → выследить (свежий спуск и 36-39 после лифта)
        if (!getFightButton() && !getLeaveButton() && getTrackButton()) {
            clickEl(getTrackButton()); await sleep(TRACK_DELAY);
            await waitFor(() => getFightButton() || getLeaveButton(), 4500);
        }
        return !!(getFightButton() || getLeaveButton());
    }

    // ============================================================
    //  ГЛАВНЫЙ ЦИКЛ
    // ============================================================
    async function runMetroLoop() {
        if (isRunning) return;
        isRunning = true;
        setRunFlag(true);
        updateStartBtn();
        log('🚀 Поиск запущен');

        // если стартовали не в метро (например, остались на странице боя) — доделать и вернуться
        if (!onMetro()) { await resolveFight(); await goMetro(); }

        let lastAttackLevel = null;
        let sameLevelCount = 0;
        let lastLevel = null;
        let finishedAll = false;
        let guard = 0;
        const REWARD_DELAY = 1000;

        while (isRunning && guard < 2000) {
            guard++;

            const level = getCurrentLevel();
            if (level != null) lastLevel = level;
            if (level != null && level > MAX_LEVEL) { finishedAll = true; break; }

            const threshold = thresholdForLevel(level);
            let cnt = 0;

            // лечимся в начале КАЖДОГО захода (до выслеживания/лифта), чтобы не словить "Вы слишком слабы".
            // restoreHP добивает HP до полного; если HP уже полное — лечит 0 и денег не тратит.
            try { await restoreHP(); } catch (e) {}

            if (cfg.modeTokens) {
                // ЗА ЖЕТОНЫ. Мёд НЕ трогаем НИКОГДА. Лифт сбрасывает кулдаун; на 36-39 после лифта докликиваем "Выследить".
                const ok = await tokensEnsureMonster();
                if (!ok) {
                    if (onFightPage()) { await resolveFight(); await goMetro(); continue; }
                    if (lastLevel != null && lastLevel >= MAX_LEVEL) { finishedAll = true; break; }
                    log('⚠️ Не удалось вызвать монстра (жетоны кончились?). Стоп.'); isRunning = false; break;
                }
                // перекат, пока награда не подойдёт: лифт "Прокатиться" (+ "Выследить" на 36-39)
                cnt = getRewardCount();
                let rr = 0;
                while (isRunning && !(threshold > 0 && cnt >= threshold) && rr < 300) {
                    rr++;
                    const elev = getTokenElevator();
                    if (!elev) { log('⚠️ Лифт за жетоны недоступен (жетоны кончились?). Стоп.'); isRunning = false; break; }
                    log(`🪙 Спуск ${level}: ${cnt} < ${threshold} → перекат за жетоны (${rr})`);
                    clickEl(elev);
                    await sleep(ELEVATOR_DELAY);
                    await waitFor(() => getFightButton() || getLeaveButton() || getTrackButton(), 4500);
                    await tokensEnsureMonster(); // на 36-39 после лифта надо ещё выследить
                    cnt = getRewardCount();
                }
            } else {
                // ЛАБУБА: «Выследить Крысомаху»
                const tb = await waitFor(() => getTrackButton(), POLL_TIMEOUT);
                if (!tb) {
                    if (onFightPage()) { await resolveFight(); await goMetro(); continue; }
                    if (lastLevel != null && lastLevel >= MAX_LEVEL) finishedAll = true; // прошли последний спуск
                    log('🏁 Кнопка "Выследить" пропала — стоп.');
                    break;
                }
                log(`🔍 Спуск ${level} | порог ≥${threshold} | выслеживаю...`);
                clickEl(tb);
                await sleep(TRACK_DELAY);
                await waitFor(() => getFightButton() || getLeaveButton());
                cnt = getRewardCount();
            }

            if (!isRunning) break;

            if (threshold > 0 && cnt >= threshold) {
                log(`🎉 Спуск ${level}: награда ${cnt} ≥ ${threshold} → НАПАСТЬ`);
                const fb = await waitFor(() => getFightButton(), 4000);
                if (!fb) { log('⚠️ Нет кнопки "Напасть", пропускаю'); continue; }
                clickEl(fb);
                await sleep(FIGHT_DELAY);
                await resolveFight();      // дуэль авто / групповой бой — скип способностями + добивание

                // последний спуск: СНАЧАЛА добить бой до конца, ПОТОМ редирект на метро, и только там — алерт
                if ((level != null ? level : lastLevel) >= MAX_LEVEL) {
                    let gf = 0;
                    while (isRunning && playerState() === 'fight' && gf < 3) { gf++; try { await makeTurn(50); } catch (e) {} }
                    try { AngryAjax.goToUrl('/metro/'); } catch (e) {}
                    await waitFor(() => onMetro() && !onFightPage(), 9000); // ждём реального возврата на метро
                    await sleep(1200);                                      // даём метро прогрузиться, чтобы алерт не смахнуло ре-рендером
                    finishedAll = true;
                    break;
                }

                await goMetro();           // гладкий редирект назад

                // защита от зацикливания при проигрышах: уровень не растёт
                const newLevel = getCurrentLevel();
                if (lastAttackLevel != null && newLevel != null && newLevel <= lastAttackLevel) sameLevelCount++;
                else sameLevelCount = 0;
                lastAttackLevel = newLevel;
                if (sameLevelCount >= SAME_LVL_STOP) { log(`⚠️ Уровень не растёт ${SAME_LVL_STOP} раз — возможно проигрыш. Стоп.`); break; }
            } else if (!cfg.modeTokens) {
                // Лабуба: награда мала → "Мужественно убежать" (с мини-кулдауном)
                log(`➡️ Спуск ${level}: награда ${cnt} < ${threshold} → убегаю`);
                const lb = await waitFor(() => getLeaveButton(), 4000);
                if (lb) {
                    clickEl(lb);
                    await sleep(LEAVE_DELAY);
                }
            }
        }

        isRunning = false;
        setRunFlag(false);
        updateStartBtn();
        if (finishedAll) {
            log('🏁 Все 40 спусков пройдены');
            gameAlert('🐀 Готово', 'Все 40 спусков пройдены — награды собраны!');
            // после полного прохождения сбрасываем настройки (не храним конфиг навсегда)
            cfg = JSON.parse(JSON.stringify(DEFAULT_CFG));
            saveCfg();
            fillPanelFromCfg();
        } else log('⏹️ Поиск остановлен');
    }

    function stopSearch() { isRunning = false; setRunFlag(false); updateStartBtn(); }

    // ============================================================
    //  UI
    // ============================================================
    const PANEL_ID = 'mw-ratsearch-panel';

    function injectStyles() {
        if (document.getElementById('mw-ratsearch-style')) return;
        const css = `
            #${PANEL_ID}{margin:8px 0;padding:8px 2px;border-top:1px solid rgba(150,110,40,.25);
                background:transparent;font:12px Tahoma,Arial,sans-serif;color:#5a3d12}
            #${PANEL_ID} .mw-rs-title{font-weight:bold;font-size:13px;margin-bottom:8px;cursor:pointer;user-select:none}
            #${PANEL_ID} .mw-rs-arrow{display:inline-block;width:12px;font-size:10px}
            #${PANEL_ID} .mw-rs-modes{display:flex;gap:14px;margin-bottom:10px}
            #${PANEL_ID} .mw-rs-mode{display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;width:160px}
            #${PANEL_ID} .mw-rs-mode img{width:48px;height:48px;object-fit:contain}
            #${PANEL_ID} .mw-rs-mode label{cursor:pointer;line-height:1.2}
            #${PANEL_ID} .mw-rs-desc{font-size:11px;font-style:italic;color:#7a5a20;margin-bottom:10px;text-align:left}
            #${PANEL_ID} .mw-rs-ranges{display:grid;grid-template-columns:auto 60px;gap:5px 8px;align-items:center;margin-bottom:10px}
            #${PANEL_ID} .mw-rs-ranges span{text-align:left}
            #${PANEL_ID} .mw-rs-ranges input{width:54px;height:22px;text-align:center;justify-self:center;border:1px solid #c9a86a;border-radius:3px}
            #${PANEL_ID} .mw-rs-save-row{text-align:center;margin-bottom:8px}
            #${PANEL_ID} .mw-rs-save-note{display:none;margin-top:5px;font-size:11px;color:#3f7a20}
            #${PANEL_ID} .mw-rs-btn{display:inline-block;padding:5px 14px;border:1px solid #905b06;border-radius:4px;background:#f0c060;
                color:#5a3d12;font-weight:bold;cursor:pointer;font-size:12px}
            #${PANEL_ID} .mw-rs-btn:hover{background:#e8b040}
            #${PANEL_ID} .mw-rs-start-btn{display:block;width:100%;box-sizing:border-box;text-align:center;
                padding:9px 0;font-size:14px;background:#e0a020}
            #${PANEL_ID} .mw-rs-start-btn:hover{background:#d49010}
        `;
        const st = document.createElement('style');
        st.id = 'mw-ratsearch-style'; st.textContent = css;
        document.head.appendChild(st);
    }

    function buildPanel() {
        const wrap = document.createElement('div');
        wrap.id = PANEL_ID;
        wrap.innerHTML = `
            <div class="mw-rs-title" id="mw-rs-toggle"><span class="mw-rs-arrow" id="mw-rs-arrow">▼</span> 🐀 Поиск наград у крысомах</div>
            <div class="mw-rs-body" id="mw-rs-body">
                <div class="mw-rs-modes">
                    <div class="mw-rs-mode">
                        <img src="/@/images/loc/buba/bubas/10.png" alt="Лабуба">
                        <label><input type="checkbox" id="mw-rs-labubu"> Проходить с активной Лабубой</label>
                    </div>
                    <div class="mw-rs-mode">
                        <img src="/@/images/obj/metro_cage.png" alt="Жетоны">
                        <label><input type="checkbox" id="mw-rs-tokens"> Проходить за жетоны</label>
                    </div>
                </div>
                <div class="mw-rs-desc">Собирает <span class="bullet"><i></i><b>пули</b></span>, <span class="sparkles"><i></i><b>искры</b></span> и <span class="snowflake"><i></i><b>снежинки</b></span> по указанным значениям.</div>
                <div class="mw-rs-ranges">
                    <span>с 1 спуска (1–9, макс 8):</span>     <input type="number" id="mw-rs-r1"  min="0" max="8">
                    <span>с 10 спуска (10–15, макс 12):</span> <input type="number" id="mw-rs-r10" min="0" max="12">
                    <span>с 16 спуска (16–20, макс 18):</span> <input type="number" id="mw-rs-r16" min="0" max="18">
                    <span>с 21 спуска (21–40, макс 24):</span> <input type="number" id="mw-rs-r21" min="0" max="24">
                </div>
                <div class="mw-rs-save-row">
                    <div class="mw-rs-btn" id="mw-rs-save">💾 Сохранить</div>
                    <div class="mw-rs-save-note" id="mw-rs-save-note">Настройки сохранены</div>
                </div>
                <div class="mw-rs-btn mw-rs-start-btn" id="mw-rs-start">🚀 Запустить</div>
            </div>
        `;
        return wrap;
    }

    function applyCollapsed(collapsed) {
        const body = document.getElementById('mw-rs-body');
        const arrow = document.getElementById('mw-rs-arrow');
        if (body) body.style.display = collapsed ? 'none' : '';
        if (arrow) arrow.textContent = collapsed ? '▶' : '▼';
    }

    function fillPanelFromCfg() {
        const v = (id, val) => { const e = document.getElementById(id); if (e) e.value = val || ''; };
        const c = (id, val) => { const e = document.getElementById(id); if (e) e.checked = !!val; };
        c('mw-rs-labubu', cfg.modeLabubu);
        c('mw-rs-tokens', cfg.modeTokens);
        v('mw-rs-r1', cfg.ranges.r1); v('mw-rs-r10', cfg.ranges.r10);
        v('mw-rs-r16', cfg.ranges.r16); v('mw-rs-r21', cfg.ranges.r21);
        applyCollapsed(panelCollapsed);
    }

    function readPanelToCfg() {
        const num = (id, max) => {
            const e = document.getElementById(id);
            let v = e ? (parseInt(e.value, 10) || 0) : 0;
            if (v < 0) v = 0;
            if (v > max) v = max;     // не больше максимума диапазона
            if (e) e.value = v;       // поправляем отображение, если ввели лишнее
            return v;
        };
        const chk = id => { const e = document.getElementById(id); return e ? !!e.checked : false; };
        cfg.modeLabubu = chk('mw-rs-labubu');
        cfg.modeTokens = chk('mw-rs-tokens');
        cfg.ranges = { r1: num('mw-rs-r1', RANGE_MAX.r1), r10: num('mw-rs-r10', RANGE_MAX.r10), r16: num('mw-rs-r16', RANGE_MAX.r16), r21: num('mw-rs-r21', RANGE_MAX.r21) };
    }

    function showSaveNote() {
        const note = document.getElementById('mw-rs-save-note');
        if (!note) return;
        note.style.display = 'block';
        clearTimeout(note._hideTimer);
        note._hideTimer = setTimeout(() => { note.style.display = 'none'; }, 1800);
    }

    function updateStartBtn() { const b = document.getElementById('mw-rs-start'); if (b) b.textContent = isRunning ? '⏹️ Стоп' : '🚀 Запустить'; }

    function bindPanel() {
        const toggle = document.getElementById('mw-rs-toggle');
        const save = document.getElementById('mw-rs-save');
        const start = document.getElementById('mw-rs-start');
        const labubu = document.getElementById('mw-rs-labubu');
        const tokens = document.getElementById('mw-rs-tokens');

        // сворачивание панели по клику на заголовок
        if (toggle && !toggle._bound) {
            toggle._bound = true;
            toggle.addEventListener('click', () => { panelCollapsed = !panelCollapsed; applyCollapsed(panelCollapsed); });
        }

        // взаимоисключающие галочки: либо Лабуба, либо жетоны
        if (labubu && !labubu._bound) { labubu._bound = true; labubu.addEventListener('change', () => { if (labubu.checked && tokens) tokens.checked = false; }); }
        if (tokens && !tokens._bound) { tokens._bound = true; tokens.addEventListener('change', () => { if (tokens.checked && labubu) labubu.checked = false; }); }

        // ограничение ввода диапазонов по максимуму (нельзя ввести больше 8/12/18/24)
        ['r1', 'r10', 'r16', 'r21'].forEach(k => {
            const e = document.getElementById('mw-rs-' + k);
            if (e && !e._bound) {
                e._bound = true;
                e.addEventListener('input', () => { const v = parseInt(e.value, 10); if (!isNaN(v) && v > RANGE_MAX[k]) e.value = RANGE_MAX[k]; });
            }
        });

        if (save && !save._bound) { save._bound = true; save.addEventListener('click', () => { readPanelToCfg(); saveCfg(); showSaveNote(); }); }
        if (start && !start._bound) {
            start._bound = true;
            start.addEventListener('click', () => {
                if (isRunning) { stopSearch(); return; }
                readPanelToCfg(); saveCfg();
                if (cfg.modeLabubu || cfg.modeTokens) { runMetroLoop(); }       // Лабуба — убег; жетоны — лифт Харони
                else { console.log('[RatSearch] Отметь режим: Лабуба или жетоны'); }
            });
        }
    }

    // стабильный контейнер блока "Обычный тоннель" — есть всегда (простой/кулдаун/встреча)
    function getTunnelBlock() { return document.querySelector('.metro-branch'); }

    function ensurePanel() {
        if (!isMetroPage) return;
        if (document.getElementById(PANEL_ID)) { bindPanel(); return; }

        // панель ВСЕГДА в блоке "Обычный тоннель" — сразу после описания (этот узел стабилен во всех состояниях)
        const block = getTunnelBlock();
        if (!block) return;

        injectStyles();
        const panel = buildPanel();
        const desc = block.querySelector(':scope > p');
        if (desc) block.insertBefore(panel, desc.nextSibling);
        else block.insertBefore(panel, block.firstChild);
        fillPanelFromCfg();
        bindPanel();
        updateStartBtn();
        log('Панель готова');
    }

    // ============================================================
    //  ОТСЛЕЖИВАНИЕ СТРАНИЦЫ
    // ============================================================
    function setupObserver() {
        observer = new MutationObserver(() => {
            isMetroPage = onMetro();
            if (isMetroPage) ensurePanel();
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }
    function startPageChecker() {
        setInterval(() => {
            const m = onMetro();
            if (m) { isMetroPage = true; ensurePanel(); }
            else if (!m && isMetroPage) { isMetroPage = false; }
        }, 1000);
    }

    function init() {
        isMetroPage = onMetro();
        setRunFlag(false);   // при любой перезагрузке страницы (F5) поиск НЕ возобновляем — это надёжный СТОП
        setupObserver();
        if (isMetroPage) ensurePanel();
        startPageChecker();
        console.log('[RatSearch] v2.2 загружен');
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
//// METRO RAT SEARCH КОНЕЦ






//Добавляю кнопки для уток и яростного инжектора в рейды
  const AUTO = {
    duck: localStorage.getItem('mw-duck') !== '0',
    fury: localStorage.getItem('mw-fury') === '1',
    helmet: localStorage.getItem('mw-helmet') !== '0',
};


function createTravelButtons(){

    if(location.pathname !== '/travel2/'){

        let panel=document.querySelector("#mw-travel-panel");

        if(panel)
            panel.remove();

        return;
    }



    if(document.querySelector("#mw-travel-panel"))
        return;



    let panel=document.createElement("div");

    panel.id="mw-travel-panel";



    let saved =
    JSON.parse(
        localStorage.getItem("mw-travel-panel-pos") || "null"
    );



    Object.assign(panel.style,{

        position:"fixed",

        left:saved ? saved.left : "20px",

        top:saved ? saved.top : "100px",

        display:"flex",

        flexDirection:"column",

        gap:"8px",

        zIndex:"2147483647"

    });



    document.body.appendChild(panel);




    // ==========================
    // DRAG ПАНЕЛИ
    // ==========================


    let drag=false;
    let moved=false;

    let dx=0;
    let dy=0;

    let startX=0;
    let startY=0;



    function start(x,y){

        drag=true;
        moved=false;

        startX=x;
        startY=y;

        dx=x-panel.offsetLeft;
        dy=y-panel.offsetTop;

    }



    function move(x,y){

        if(!drag)
            return;


        if(
            Math.abs(x-startX)>5 ||
            Math.abs(y-startY)>5
        )
            moved=true;



        panel.style.left =
        (x-dx)+"px";


        panel.style.top =
        (y-dy)+"px";

    }



    function end(){

        if(!drag)
            return;


        drag=false;


        localStorage.setItem(
            "mw-travel-panel-pos",
            JSON.stringify({

                left:panel.style.left,

                top:panel.style.top

            })
        );

    }




    panel.addEventListener(
        "mousedown",
        e=>{


            if(e.target.tagName==="INPUT")
                return;


            e.preventDefault();


            start(
                e.clientX,
                e.clientY
            );


        }
    );



    document.addEventListener(
        "mousemove",
        e=>{

            move(
                e.clientX,
                e.clientY
            );

        }
    );



    document.addEventListener(
        "mouseup",
        end
    );




    panel.addEventListener(
        "touchstart",
        e=>{


            if(e.target.tagName==="INPUT")
                return;


            let t=e.touches[0];


            start(
                t.clientX,
                t.clientY
            );


        },
        {passive:false}
    );



    document.addEventListener(
        "touchmove",
        e=>{


            if(!drag)
                return;


            let t=e.touches[0];


            move(
                t.clientX,
                t.clientY
            );


            e.preventDefault();


        },
        {passive:false}
    );



    document.addEventListener(
        "touchend",
        end
    );





    function makeBtn(id,img,callback){


        let btn=document.createElement("div");

        btn.id=id;


        btn.innerHTML=`

        <img src="${img}"
        style="
        width:64px;
        height:64px;
        pointer-events:none;
        ">

        <span></span>

        `;



        Object.assign(btn.style,{

            width:"80px",

            height:"80px",

            background:"#333",

            border:"3px solid #888",

            borderRadius:"12px",

            display:"flex",

            alignItems:"center",

            justifyContent:"center",

            position:"relative",

            cursor:"pointer",

            boxShadow:
            "0 0 5px black,inset 0 0 8px #555"

        });



        let span=btn.querySelector("span");


        Object.assign(span.style,{

            position:"absolute",

            bottom:"2px",

            right:"4px",

            color:"white",

            fontSize:"16px",

            fontWeight:"bold"

        });




        function update(){

            span.textContent =
            callback() ? "" : "OFF";

        }



        btn.onclick=e=>{


            if(moved)
                return;


            callback(true);

            update();


        };



        update();



        panel.appendChild(btn);


        return btn;

    }






    let duckBtn=makeBtn(
        "mw-duck-btn",
        "/@/images/obj/dung_prize/duck.png",

        click=>{

            if(click){

                AUTO.duck=!AUTO.duck;


                localStorage.setItem(
                    "mw-duck",
                    AUTO.duck?"1":"0"
                );

            }


            return AUTO.duck;

        }
    );






    let furyBtn=makeBtn(
        "mw-fury-btn",
        "/@/images/obj/../ico/ability/fury_2.png",

        click=>{

            if(click){

                AUTO.fury=!AUTO.fury;


                localStorage.setItem(
                    "mw-fury",
                    AUTO.fury?"1":"0"
                );

            }


            return AUTO.fury;

        }
    );







    let helmetBtn=makeBtn(
        "mw-helmet-btn",
        "/@/images/obj/helmet_mf1.png",

        click=>{

            if(click){

                AUTO.helmet=!AUTO.helmet;


                localStorage.setItem(
                    "mw-helmet",
                    AUTO.helmet?"1":"0"
                );

            }


            return AUTO.helmet;

        }
    );






    // поле строго ПОД шлемом

    let input=document.createElement("input");


    input.type="number";

    input.min=1;

    input.value =
    localStorage.getItem("mw-helmet-count") || 1;



    Object.assign(input.style,{

        position:"absolute",

        left:"12px",

        top:"82px",

        width:"55px",

        height:"20px",

        textAlign:"center",

        zIndex:"999999"

    });




    input.onmousedown=e=>{
        e.stopPropagation();
    };


    input.onclick=e=>{
        e.stopPropagation();
    };


    input.ontouchstart=e=>{
        e.stopPropagation();
    };



    input.onchange=()=>{

        localStorage.setItem(
            "mw-helmet-count",
            input.value
        );

    };



    helmetBtn.style.marginBottom="25px";


    helmetBtn.appendChild(input);



}



setInterval(
    createTravelButtons,
    1000
);


//добавление иинформации о ракете ------------
(function(){'use strict';const ITEM_REL='10874',TEXT=' и добавь +1 предмет в слоты!';function addText(){let item=document.querySelector('li.object[rel="'+ITEM_REL+'"]');if(!item)return;let characteristics=item.querySelector('.characteristics');if(!characteristics)return;characteristics.style.height='57px';let textBlock=characteristics.querySelector('div');if(!textBlock||textBlock.dataset.added)return;textBlock.appendChild(document.createTextNode(TEXT));textBlock.dataset.added='1'}addText();new MutationObserver(addText).observe(document.body,{childList:true,subtree:true})})();
//--------------------- обмен сири кнопка -----------------------


(function(){
'use strict';

let busy=false;
const d=t=>new Promise(r=>setTimeout(r,t));

function msg(t){
let x=document.createElement("div");
x.textContent=t;
x.style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#000;color:#fff;padding:10px 20px;z-index:999999;";
document.body.appendChild(x);
setTimeout(()=>x.remove(),2000);
}

async function autoTrade(){
if(busy)return;

const img=document.querySelector('img[data-st="15312"]');
if(!img)return console.log("Siri не найден");

let box=img.closest(".object-thumb")||img.parentElement;
let count=box?.innerText.match(/\d+/)?.[0]||1;

const n=+(prompt("Сколько раз выполнить обмен?",count));
if(!n||n<1)return;

busy=true;

const item=img.dataset.id;

try{
for(let i=1;i<=n;i++){

await fetch("/phone/call/tradeItemView/",{
method:"POST",
credentials:"include",
headers:{
"Content-Type":"application/x-www-form-urlencoded; charset=UTF-8",
"X-Requested-With":"XMLHttpRequest"
},
body:`ajax=1&item=${item}&slot=phone3`
});

await d(100);

await fetch("/phone/call/giveItem/",{
method:"POST",
credentials:"include",
headers:{
"Content-Type":"application/x-www-form-urlencoded; charset=UTF-8",
"X-Requested-With":"XMLHttpRequest"
},
body:"ajax=1&slot=phone3"
});

await d(100);

}

msg("обмен совершен");

}finally{
busy=false;
}
}


function addButton(){

const img=document.querySelector('.object-thumbs[htab="inventory"] img[data-st="15312"]');
if(!img)return;

const p=img.parentElement;
if(!p||p.querySelector(".mw-auto-trade"))return;

const b=document.createElement("div");
b.className="action mw-auto-trade";
b.innerHTML="<span>автообмен</span>";
b.onclick=autoTrade;
p.appendChild(b);

}

addButton();

new MutationObserver(addButton).observe(document.body,{childList:true,subtree:true});

})();

// ------------------Панель с ключами и другими фичами ---------

(function () {
'use strict';


const STORAGE_KEY = 'mw_shop_key';
const BUTTON_POS_KEY = 'mw_key_button_position';

const BUTTON_ID = 'mw-key-button';
const PANEL_ID = 'mw-key-panel';



// ===============================
// защита от двойного перехвата
// ===============================

if(window.mwKeyPanelLoaded)
    return;

window.mwKeyPanelLoaded = true;



let SHOP_KEY =
localStorage.getItem(STORAGE_KEY) || '';





// ===============================
// ловим ключ из ручной покупки
// ===============================


const oldSend =
XMLHttpRequest.prototype.send;



XMLHttpRequest.prototype.send =
function(body){


    try{


        if(body){


            let str =
            body.toString();



            let m =
            str.match(
                /key=([a-z0-9]{40})/i
            );



            if(m){


                SHOP_KEY = m[1];


                localStorage.setItem(
                    STORAGE_KEY,
                    SHOP_KEY
                );


                console.log(
                    'MosWar key saved:',
                    SHOP_KEY
                );


            }

        }


    }catch(e){}



    return oldSend.apply(
        this,
        arguments
    );

};









const ITEMS = [

{
name:'Шаурма',
img:'/ @/images/obj/box_shaurma_key.png'.replace(' ',''),
item:15891
},

{
name:'Ключ',
img:'/ @/images/obj/key1.png'.replace(' ',''),
item:812
},

{
name:'Совет',
img:'/ @/images/obj/box_sovet_2023_key.png'.replace(' ',''),
item:14818
}

];









// ===============================
// покупка
// ===============================


async function buyItem(item,amount){


    SHOP_KEY =
    localStorage.getItem(STORAGE_KEY) || '';



    if(!SHOP_KEY){


        alert(
        'Сначала сделайте одну обычную покупку ключа через игру'
        );


        return;

    }




    let body =
    new URLSearchParams({

        key:SHOP_KEY,

        action:'buy',

        item:String(item),

        amount:String(amount),

        return_url:'/berezka/section/mixed/',

        type:'',

        ajax_ext:'2',

        autochange_honey:'0'

    });





    let r =
    await fetch(
        '/shop/json/',
        {

        method:'POST',

        credentials:'include',

        headers:{

        'Content-Type':
        'application/x-www-form-urlencoded; charset=UTF-8',

        'X-Requested-With':
        'XMLHttpRequest'

        },


        body:
        body.toString()

        }

    );




    let data =
    await r.json();



    console.log(data);




    if(data.result===1){


        location.reload();


    }
    else{


        localStorage.removeItem(
            STORAGE_KEY
        );


        SHOP_KEY='';



        alert(
        'Ключ устарел. Сделайте одну ручную покупку.'
        );


    }

}









// ===============================
// панель ключей
// ===============================


function createPanel(){


if(document.getElementById(PANEL_ID))
return;



let panel =
document.createElement('div');


panel.id=PANEL_ID;



Object.assign(panel.style,{

position:'fixed',

display:'none',

flexDirection:'column',

gap:'10px',

padding:'8px',

background:'rgba(0,0,0,.65)',

borderRadius:'12px',

zIndex:999998

});





ITEMS.forEach(k=>{


let box =
document.createElement('div');


box.style.textAlign='center';





let img =
document.createElement('img');


img.src=k.img;

img.width=65;

img.height=65;

img.style.cursor='pointer';





let input =
document.createElement('input');


input.type='number';

input.min=1;

input.value=1;

input.style.width='50px';

input.style.display='block';

input.style.margin='3px auto';





img.onclick=()=>{


buyItem(
k.item,
Number(input.value)||1
);


};




box.appendChild(img);

box.appendChild(input);


panel.appendChild(box);


});



document.body.appendChild(panel);


}









// ===============================
// кнопка открытия панели
// ===============================


function createButton(){


if(document.getElementById(BUTTON_ID))
return;



let btn =
document.createElement('div');


btn.id=BUTTON_ID;



let saved =
localStorage.getItem(
BUTTON_POS_KEY
);



let left='20px';
let top='150px';



if(saved){


try{


let p =
JSON.parse(saved);


left=p.left;

top=p.top;


}catch(e){}



}







Object.assign(btn.style,{

position:'fixed',

left:left,

top:top,

width:'65px',

height:'65px',

background:'#333',

border:'2px solid #aaa',

borderRadius:'12px',

zIndex:999999,

display:'flex',

alignItems:'center',

justifyContent:'center',

touchAction:'none'

});






let img =
document.createElement('img');


img.src=
'/@/images/obj/key1.png';

img.width=45;

img.height=45;



btn.appendChild(img);







let drag=false;

let moved=false;

let dx=0;

let dy=0;



function savePosition(){


localStorage.setItem(

BUTTON_POS_KEY,

JSON.stringify({

left:btn.style.left,

top:btn.style.top

})

);


}






function start(x,y){

drag=true;

moved=false;

dx=x-btn.offsetLeft;

dy=y-btn.offsetTop;

}





function move(x,y){


if(!drag)
return;



if(
Math.abs(x-btn.offsetLeft)>5 ||
Math.abs(y-btn.offsetTop)>5
)

moved=true;



btn.style.left=
(x-dx)+'px';


btn.style.top=
(y-dy)+'px';



updatePanel();


}






function end(){

drag=false;

savePosition();

}






btn.addEventListener(
'mousedown',
e=>start(
e.clientX,
e.clientY
)
);



document.addEventListener(
'mousemove',
e=>move(
e.clientX,
e.clientY
)
);



document.addEventListener(
'mouseup',
end
);





btn.addEventListener(
'touchstart',
e=>{

let t=e.touches[0];

start(
t.clientX,
t.clientY
);


},
{passive:false}
);





btn.addEventListener(
'touchmove',
e=>{


let t=e.touches[0];

move(
t.clientX,
t.clientY
);


e.preventDefault();


},
{passive:false}
);





btn.addEventListener(
'touchend',
end
);







btn.onclick=()=>{


if(moved)
return;



let p =
document.getElementById(PANEL_ID);



p.style.display =
p.style.display==='flex'
?'none'
:'flex';



updatePanel();


};




document.body.appendChild(btn);


}









function updatePanel(){


let b =
document.getElementById(BUTTON_ID);


let p =
document.getElementById(PANEL_ID);



if(!b||!p)
return;



p.style.left =
b.offsetLeft+'px';


p.style.top =
(
b.offsetTop+
b.offsetHeight+
5
)+'px';


}








function init(){


createButton();

createPanel();

updatePanel();


}



window.addEventListener(
'load',
init
);



})();

//функция сделать ход


function groupFightMakeStep()
{
	console.log('groupFightMakeStep');
	$("button[type=submit]").addClass('disabled').attr('disabled', 'disabled');
	$("button[type=submit]").parents("div.center:first").find("div.hint").hide();
	//$.post("/fight/", {action: $('#actionfield').val(), item: $("input:radio[name=item]:checked").val(), target: $("input:radio[name=target]:checked").val(), json: 1}, function(data) {
	//});
	var actionVal = $('#actionfield').val();
	var postData = {action: actionVal, item: $("input:radio[name=item]:checked").val(), json: 1};

	if (actionVal === 'arena') {
        postData.target = $("input:radio[name=target]:checked").val();
        postData.deffence = Array.from(document.querySelectorAll(`[name=blindfight-defence]`)).filter(i => i.checked).map(t => t.value);
        postData.attack= Array.from(document.querySelectorAll(`[name=blindfight-attack]`)).filter(i => i.checked).map(t => t.value);
    } else if (actionVal === 'usesuper') {
		postData.target = $("input:radio[name=superhit]:checked").val();
		var targets = [];
		$("input[name=\"targets[]\"]:checked").each(function(){
			targets.push($(this).val());
		});
		postData["targets[]"] = targets;
	} else if (actionVal === 'useabl' && $("input[name=\"targets[]\"]:checked").length > 0) {
        postData.target = $("input:radio[name=target]:checked").val();
        var targets = [];
        $("input[name=\"targets[]\"]:checked").each(function(){
            targets.push($(this).val());
        });
        postData["targets[]"] = targets;
	} else {
		postData.target = $("input:radio[name=target]:checked").val();
	}
	postUrl("/fight/", postData, "post", function(data){
		if (data.refresh) {
			AngryAjax.goToUrl(AngryAjax.getCurrentUrl());
		} else if (!data.standard_ajax) {
			$("button[type=submit]").hide();
			$("div.waiting").show();
		}
	});
}




//три кнопки на прокачку покемона и на смену нефтепровода и пропуск хода

(function () {

    'use strict';


    // =====================================
    // НЕ ЗАПУСКАТЬ ВНУТРИ iframe
    // =====================================

    if (window.top !== window.self) {
        return;
    }



    // =====================================
    // Защита от повторного запуска
    // =====================================

    if (window.mwButtonsLoaded) {
        return;
    }

    window.mwButtonsLoaded = true;




    // =====================================
    // Удаляем старые копии
    // =====================================

    [
        'mw-pokemon-btn',
        'mw-hard-switch',
        'mw-fight-turn'
    ].forEach(id => {

        document.querySelectorAll('#' + id)
            .forEach(el => el.remove());

    });







    // =====================================
    // Универсальное перетаскивание
    // =====================================

    function makeDraggable(btn, storageName) {


        let dragging = false;
        let moved = false;


        let startX = 0;
        let startY = 0;


        let startLeft = 0;
        let startTop = 0;



        btn.addEventListener('pointerdown', e => {


            dragging = true;
            moved = false;


            startX = e.clientX;
            startY = e.clientY;


            startLeft = btn.offsetLeft;
            startTop = btn.offsetTop;


            btn.setPointerCapture(e.pointerId);

        });





        btn.addEventListener('pointermove', e => {


            if (!dragging)
                return;



            let dx = e.clientX - startX;
            let dy = e.clientY - startY;



            if (!moved) {


                if (
                    Math.abs(dx) < 5 &&
                    Math.abs(dy) < 5
                ) {
                    return;
                }


                moved = true;

            }





            let x = startLeft + dx;
            let y = startTop + dy;




            x = Math.max(
                0,
                Math.min(
                    window.innerWidth - btn.offsetWidth,
                    x
                )
            );


            y = Math.max(
                0,
                Math.min(
                    window.innerHeight - btn.offsetHeight,
                    y
                )
            );




            btn.style.left = x + 'px';
            btn.style.top = y + 'px';



            e.preventDefault();


        });






        btn.addEventListener('pointerup', e => {


            dragging = false;



            try {

                btn.releasePointerCapture(e.pointerId);

            } catch(err) {}





            if (moved) {


                localStorage.setItem(
                    storageName + '-x',
                    btn.offsetLeft
                );


                localStorage.setItem(
                    storageName + '-y',
                    btn.offsetTop
                );


            }




            setTimeout(() => {

                moved = false;

            }, 50);


        });




        return () => moved;

    }









    // =====================================
    // КНОПКА POKEMON
    // =====================================


    // =====================================
// КНОПКА POKEMON
// =====================================

const pokemonBtn = document.createElement('div');

pokemonBtn.id = 'mw-pokemon-btn';


// картинка покемона
pokemonBtn.innerHTML = `
    <img src="/@/images/obj/gifts2016/pokemon/pika.png"
         style="
            width:64px;
            height:64px;
            pointer-events:none;
         ">
`;



pokemonBtn.style.cssText = `

    position:fixed;


    left:${localStorage.getItem('mw-pokemon-x') ?? 20}px;

    top:${localStorage.getItem('mw-pokemon-y') ?? 100}px;



    width:80px;

    height:80px;



    background:#333;



    display:flex;

    align-items:center;

    justify-content:center;



    border:3px solid #888;

    border-radius:12px;



    cursor:grab;


    user-select:none;

    touch-action:none;



    z-index:2147483647;



    box-sizing:border-box;



    box-shadow:
        0 0 5px black,
        inset 0 0 8px #555;

`;



    document.body.appendChild(pokemonBtn);



    const pokemonMoved =
        makeDraggable(
            pokemonBtn,
            'mw-pokemon'
        );





    pokemonBtn.addEventListener('click', async () => {


        if (location.pathname !== '/pokemon/')
            return;


        if (pokemonMoved())
            return;





        for (let i = 1; i <= 50; i++) {


    $.post(
        '/pokemon/',
        {
            action:'train-pokemon'
        },
        'post',
        1
    );


    await new Promise(r =>
        setTimeout(r,30)
    );


}


// =====================================
// Сообщение после тренировки
// =====================================

const msg = document.createElement('div');

msg.textContent = 'Тренировка завершена';


msg.style.cssText = `

    position:fixed;

    left:50%;

    top:50%;

    transform:translate(-50%,-50%);


    background:#009900;

    color:white;


    padding:20px 40px;


    font-size:28px;

    font-weight:bold;


    border:3px solid black;

    border-radius:15px;


    z-index:2147483647;


    box-shadow:0 0 20px black;

`;


document.body.appendChild(msg);



setTimeout(()=>{


    msg.remove();


    location.reload();


},1000);


    });









    // =====================================
    // HARD / USUAL
    // =====================================


    const hardBtn = document.createElement('div');


    hardBtn.id = 'mw-hard-switch';



    hardBtn.style.cssText = `

        position:fixed;


        left:${localStorage.getItem('mw-hard-switch-x') ?? 0}px;

        top:${localStorage.getItem('mw-hard-switch-y') ?? 50}px;


        width:100px;

        height:100px;


        z-index:2147483647;


        cursor:grab;


        display:flex;

        align-items:center;

        justify-content:center;


        font-size:24px;

        font-weight:bold;


        color:white;


        border:2px solid black;

        border-radius:8px;


        user-select:none;

        touch-action:none;


        box-sizing:border-box;

    `;



    document.body.appendChild(hardBtn);



    let hardMode = true;



    function updateHard(){


        if(hardMode){

            hardBtn.style.background='#009900';

            hardBtn.textContent='DO USUAL';

        } else {

            hardBtn.style.background='#c00000';

            hardBtn.textContent='DO HARD';

        }

    }





    function sendMode(){


        $.post(
            '/neftlenin/',
            {
                action:'selectType',
                type:hardMode ? 'hard' : 'usual'
            },
            'json'
        );

    }





    const hardMoved =
        makeDraggable(
            hardBtn,
            'mw-hard-switch'
        );





    hardBtn.addEventListener('click',()=>{


       if(!location.pathname.startsWith('/neftlenin/'))
            return;


        if(hardMoved())
            return;



        hardMode = !hardMode;


        updateHard();

        sendMode();


    });




    updateHard();









    // =====================================
    // КНОПКА ХОД
    // =====================================


    const fightBtn = document.createElement('div');


    fightBtn.id = 'mw-fight-turn';


    fightBtn.textContent = 'ХОД';




    fightBtn.style.cssText = `

        position:fixed;


        left:${localStorage.getItem('mw-fight-turn-x') ?? 250}px;

        top:${localStorage.getItem('mw-fight-turn-y') ?? 100}px;


        width:120px;

        height:120px;


        background:#ff9800;


        color:white;


        font-size:28px;

        font-weight:bold;


        display:flex;


        align-items:center;

        justify-content:center;


        border:3px solid black;


        border-radius:50%;


        cursor:grab;


        user-select:none;


        touch-action:none;


        z-index:2147483647;


        box-sizing:border-box;

    `;



    document.body.appendChild(fightBtn);




    const fightMoved =
        makeDraggable(
            fightBtn,
            'mw-fight-turn'
        );





    fightBtn.addEventListener('click',()=>{


        if(!location.pathname.startsWith('/fight/'))
            return;


        if(fightMoved())
            return;



        groupFightMakeStep();


    });









    // =====================================
    // Управление видимостью
    // =====================================


    function checkPages(){


        pokemonBtn.style.display =
            location.pathname === '/pokemon/'
            ? 'flex'
            : 'none';




        hardBtn.style.display =location.pathname.startsWith('/neftlenin/')
            ? 'flex'
            : 'none';




        fightBtn.style.display =
            location.pathname.startsWith('/fight/')
            ? 'flex'
            : 'none';


    }





    checkPages();



    setInterval(
        checkPages,
        1000
    );



})();
new MutationObserver(() => {

    if (
        location.pathname === '/neftlenin/' &&
        !document.getElementById('mw-hard-switch')
    ) {
        location.reload();
    }

}).observe(document.body,{
    childList:true,
    subtree:true
});


//тут что то про допинги
(function() {
  let eqObserver = null;

  if (!document.getElementById('inv-changes-css')) {
    const style = document.createElement('style');
    style.id = 'inv-changes-css';
    style.textContent = 'span.htab[htab="eatDops"] { display: none !important; } td.dopings-cell { display: none !important; }';
    (document.head || document.documentElement).appendChild(style);
  }

  const setWidths = function(eqW, petW) {
    const eqCell = document.querySelector('td.equipment-cell');
    const petCell = document.querySelector('td.pet-cell');
    if (!eqCell || !petCell) return;
    eqCell.style.width = eqW + 'px';
    const innerDiv = eqCell.querySelector('div[style*="width"]');
    if (innerDiv) innerDiv.style.width = eqW + 'px';
    const vtabs = eqCell.querySelector('.vtabs');
    if (vtabs) vtabs.style.width = eqW + 'px';
    const dd = eqCell.querySelector('.vtabs > dd');
    if (dd) dd.style.width = eqW + 'px';
    eqCell.querySelectorAll('.object-thumbs').forEach(el => el.style.width = eqW + 'px');
    petCell.style.width = petW + 'px';
    const petVtabs = petCell.querySelector('.vtabs');
    if (petVtabs) petVtabs.style.width = petW + 'px';
    const petDd = petCell.querySelector('.vtabs > dd');
    if (petDd) petDd.style.width = petW + 'px';
    petCell.querySelectorAll('.object-thumbs').forEach(el => el.style.width = petW + 'px');
  };

  const initInventoryChanges = function() {
    const eqCell = document.querySelector('td.equipment-cell');
    if (!eqCell) return;

    const allBtns = Array.from(document.querySelectorAll('div.button#trainer-button'));
    const trainBtn = allBtns.find(el => el.querySelector('.f')?.textContent.trim() === 'Тренироваться');
    if (trainBtn) trainBtn.querySelector('.f').textContent = 'Тренер';
    const navykiBtn = allBtns.find(el => el.querySelector('.f')?.textContent.trim() === 'Навыки');

    // Кнопка Абилки — перемещаем из dopings-cell сразу как появится eatDops таб
    const moveAbilki = function() {
      if (eqCell.querySelector('#abilki-eq-btn')) return;
      const srcBtn = document.querySelector('td.dopings-cell span.htab.cocktails[htab="dopings"]');
      const dopHtab = eqCell.querySelector('span.htab[htab="eatDops"]');
      if (srcBtn && dopHtab) {
        srcBtn.id = 'abilki-eq-btn';
        dopHtab.after(srcBtn);
      }
    };
    moveAbilki();
    if (!eqCell.querySelector('#abilki-eq-btn')) {
      const abilkiObs = new MutationObserver(() => {
        if (eqCell.querySelector('span.htab[htab="eatDops"]') &&
            document.querySelector('td.dopings-cell span.htab.cocktails[htab="dopings"]')) {
          abilkiObs.disconnect();
          moveAbilki();
          addNastroika();
        }
      });
      abilkiObs.observe(document.body, { childList: true, subtree: true });
    }

    const addNastroika = function() {
      if (!window._mwSchedulerEnabled) return;
      if (document.getElementById('mw-nastroika-tab')) return;
      const statDt = document.querySelector('#statistics-accordion dt');
      if (!statDt) return;
      const btn = document.createElement('span');
      btn.id = 'mw-nastroika-tab';
      btn.textContent = 'Настройка';
      btn.style.cssText = 'float:right;cursor:pointer;font-size:11px;opacity:0.75;text-decoration:underline;';
      btn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        if (typeof window._mwOpenScheduler === 'function') window._mwOpenScheduler();
      });
      statDt.querySelector('div > div').prepend(btn);
    };
    addNastroika();

    if (!document.getElementById('dopy-toggle-btn') && navykiBtn) {
      const dopyBtn = navykiBtn.cloneNode(true);
      dopyBtn.id = 'dopy-toggle-btn';
      dopyBtn.querySelector('.f').innerHTML = '<img src="/@/images/obj/gifts2023/icecream/items/blue_3_64.png" style="width:36px;height:32px;vertical-align:middle;margin-top:-14px;">';
      dopyBtn.removeAttribute('onclick');
      dopyBtn.style.cursor = 'pointer';
      navykiBtn.after(document.createTextNode('\n'), dopyBtn);
      dopyBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const dopTab = document.querySelector('span.htab[htab="eatDops"]');
        if (dopTab) dopTab.click();
      });
    }

    setWidths(432, 220);

    if (eqObserver) eqObserver.disconnect();
    eqObserver = new MutationObserver(() => {
      if (!document.getElementById('dopy-toggle-btn') || !eqCell.querySelector('#abilki-eq-btn')) initInventoryChanges();
    });
    eqObserver.observe(eqCell, { childList: true, subtree: true });
  };
  window._mwInitInventory = initInventoryChanges;

  $(document).ajaxStop(() => {
    if (window.location.pathname.startsWith('/player/')) {
      setTimeout(initInventoryChanges, 100);
    } else {
      if (eqObserver) { eqObserver.disconnect(); eqObserver = null; }
    }
  });

  const _startObserver = setInterval(() => {
    if (!window.location.pathname.startsWith('/player/')) return;
    const eqCell = document.querySelector('td.equipment-cell');
    if (eqCell) {
      clearInterval(_startObserver);
      initInventoryChanges();
    }
  }, 200);
})();
// ====== КОНЕЦ ИЗМЕНЕНИЙ ИНВЕНТАРЯ ======


// ======= eatDops-патч =======
(function(){

  // Защитные меры: удалим старые окна/таблицы, если они остались
  try {
    var toolbar = document.querySelector('.batch-use-toolbar');
if (toolbar && toolbar.parentNode) {
    toolbar.parentNode.removeChild(toolbar);
}
    var _Adoc = (function(){
      var f = top.document.getElementById('game-frame');
      return f ? f.contentWindow.document : top.document;
    })();
    // удаляем старый dops1form если есть
    var old1 = _Adoc.getElementById('dops1formId');
    if (old1) old1.remove();
    var oldAlertMain = _Adoc.getElementById('alert-main');
    if (oldAlertMain) oldAlertMain.remove();
  } catch(e){
    console.warn('eatDops patch: cleanup failed', e);
  }

  // Перекрываем prepareDops — чтобы старый код не создавал окно
  try {
    // если prepareDops определена, заменим на noop; иначе создаём заглушку
    if (typeof window.prepareDops !== 'undefined') {
      try { window.prepareDops = function(){ return; }; } catch(e){ console.warn('cannot override top.prepareDops', e); }
    } else {
      window.prepareDops = function(){ return; };
    }
  } catch(e){
    console.warn('prepareDops override failed', e);
  }

  // Функции для работы с документом (iframe-aware)
  function getRealDoc(){
    var frm = top.document.getElementById('game-frame');
    return frm ? frm.contentWindow.document : top.document;
  }
  var Adoc = getRealDoc();

  // Рендер вкладки и кнопки (в стиле старого UI)
  function ensureEatDopsUI() {
    Adoc = getRealDoc();
    if (!Adoc) return;

    // если вкладка уже есть — убедимся что слушатель стоит
    var tab = Adoc.querySelector('span.htab[htab="eatDops"]');
    if (!tab) {
      var anchor = Adoc.querySelector('dt.selected.active.nodot span.htab[htab="superhits"]');
      if (anchor && anchor.parentNode) {
        var eatDopsTab = Adoc.createElement('span');
        eatDopsTab.className = 'htab';
        eatDopsTab.setAttribute('htab','eatDops');
        eatDopsTab.innerHTML = '<i class="htab-left"></i><span class="htab-middle">Доп</span><i class="htab-right"></i>';
        anchor.parentNode.insertBefore(eatDopsTab, anchor.nextSibling);
        tab = eatDopsTab;
      }
    }
    if (tab && !tab._eatListenerAdded) {
      tab.addEventListener('click', openDopsSelector);
      tab._eatListenerAdded = true;
    }

    // также вставим кнопку перед блоком dopings, если там есть контейнер
    var container = Adoc.querySelector('div[htab="eatDops"]');
    if (container && !Adoc.getElementById('eatDops-btn')) {
      renderEatDopsButton(container);
    }
  }

  function renderEatDopsButton(targetBefore){
    Adoc = getRealDoc();
    if (!Adoc) return;
    if (Adoc.getElementById('eatDops-btn')) return;

    var btn = Adoc.createElement('div');
    btn.className = 'button';
    btn.id = 'eatDops-btn';
    btn.style.cursor = 'pointer';
    btn.innerHTML = '<span class="f"><i class="rl"></i><i class="bl"></i><i class="brc"></i><div class="c">Допнуться</div></span>';

    try {
      if (targetBefore && targetBefore.parentNode) targetBefore.parentNode.insertBefore(btn, targetBefore);
      else (Adoc.body || Adoc).appendChild(btn);
    } catch(e){
      (Adoc.body || Adoc).appendChild(btn);
    }

    btn.addEventListener('click', openDopsSelector);
  }

  // Открыть окно выбора допов (копируем thumbs из #dopings-accordion)
function openDopsSelector(){
  Adoc = getRealDoc();
  if (!Adoc) return;

  // не дублировать окно
  if (Adoc.getElementById('mw-new-dops-win')) return;

  // ищем оригинал списка допов
  var dopAcc = Adoc.getElementById('dopings-accordion') || Adoc.querySelector('div.object-thumbs[htab="dopings"]') || Adoc.querySelector('.object-thumbs[htab="dopings"]');
  if (!dopAcc) {
    showQuickAlert('Ошибка', 'Не найден список допов на странице.');
    return;
  }

  // создаём модальное окно
  var wrap = Adoc.createElement('div');
  wrap.className = 'alert alert1';
  wrap.id = 'mw-new-dops-win';
  wrap.style.cssText = 'display:block; top:300px; width:520px;';

  wrap.innerHTML = ''
    + '<div class="padding">'
      + '<h2>Выбрать допы</h2>'
      + '<div class="data">'
        + '<div id="dop-list" style="height:auto; overflow:visible; clear:both;"></div>'
        + '<div class="actions" style="clear:both; margin-top:12px;">'
          + '<div id="dop-ok" class="button"><span class="f"><i class="rl"></i><i class="bl"></i><i class="brc"></i><div class="c">ОК</div></span></div>'
          + '<div id="dop-cancel" class="button"><span class="f"><i class="rl"></i><i class="bl"></i><i class="brc"></i><div class="c">Отмена</div></span></div>'
        + '</div>'
      + '</div>'
    + '</div>';

  Adoc.body.appendChild(wrap);

  // клонируем блок с допами, но работаем с клоном
  var tmp = dopAcc.cloneNode(true);
  var thumbs = tmp.querySelectorAll('.object-thumb, li.object, span.object-thumb, .object');

  var cont = wrap.querySelector('#dop-list');

  // если нашли сущности .object-thumb — обработаем их
  if (thumbs && thumbs.length) {
    thumbs.forEach(function(thumb){
      try {
        var container = Adoc.createElement('div');
        container.style.cssText = 'display:inline-block; margin:4px; width:72px; height:72px; vertical-align:top; cursor:pointer; text-align:center;';

        // Проверяем, использован ли уже этот доп
        var isAlreadyUsed = false;
        var actionDiv = thumb.querySelector('.action.disabled');
        if (actionDiv) {
          var spanText = actionDiv.querySelector('span');
          if (spanText && spanText.textContent && spanText.textContent.trim() === 'уже') {
            isAlreadyUsed = true;
          }
        }

        // Если доп уже использован, добавляем красную обводку сразу
        if (isAlreadyUsed) {
          container.style.outline = '3px solid #ff0000';
          container.style.cursor = 'not-allowed';
          container.dataset.disabled = '1';
        } else {
          container.dataset.disabled = '0';
        }

        // иногда thumb уже содержит padding; клонируем узел, чтобы не вынести события
        var node = thumb.cloneNode(true);
        // очистим возможные кнопки внутри
        var act = node.querySelector('.action, .actions, button');
        if (act) act.remove();
        container.appendChild(node);

        // выбираем картинку с data-id (варианты селекторов)
        var img = container.querySelector('img[data-id], img[data-st], img[carid], img');
        if (img && img.getAttribute('data-id')) {
          container.dataset.itemId = img.getAttribute('data-id');
        } else if (img && img.getAttribute('data-st')) {
          container.dataset.itemId = img.getAttribute('data-st');
        } else if (thumb.getAttribute && thumb.getAttribute('rel')) {
          container.dataset.itemId = thumb.getAttribute('rel');
        }

        // Добавляем обработчик клика только для неиспользованных допов
        if (!isAlreadyUsed) {
          container.addEventListener('click', function(){
            if (container.dataset.selected === '1') {
              container.dataset.selected = '0';
              container.style.outline = '';
            } else {
              container.dataset.selected = '1';
              container.style.outline = '3px solid #48a048';
            }
          });
        } else {
          // Для использованных допов можно добавить всплывающую подсказку
          container.title = 'Этот доп уже использован';
        }

        cont.appendChild(container);
      } catch(e){ console.warn('Ошибка обработки элемента', e); }
    });
  } else {
    // fallback — покажем текст если ничего не найдено
    var empty = Adoc.createElement('div');
    empty.textContent = 'Не найдено карточек допов.';
    cont.appendChild(empty);
  }

  // тултипы — вызываем _mouseover/_mousemove/_mouseout из m.items по data-id предмета
  $(cont).find('img[tooltip="1"]').each(function() {
    $(this)
      .on('mouseover', function(e) { var it = m.items[$(this).data('id')]; if (it && it._mouseover) it._mouseover(e); })
      .on('mousemove', function(e) { var it = m.items[$(this).data('id')]; if (it && it._mousemove) it._mousemove(e); })
      .on('mouseout',  function(e) { var it = m.items[$(this).data('id')]; if (it && it._mouseout)  it._mouseout(e);  });
  });

  // кнопки
  wrap.querySelector('#dop-cancel').addEventListener('click', function(){ wrap.remove(); });
  wrap.querySelector('#dop-ok').addEventListener('click', function(){ collectAndUse(wrap); });
}

  function showQuickAlert(title, text) {
    try {
      if (typeof showAlert === 'function') showAlert(title, text);
      else alert(title + '\n' + text);
    } catch(e){ alert(title + '\n' + text); }
  }

  async function collectAndUse(win) {
    try {
      var ids = [];
      // собираем выбранные контейнеры
      win.querySelectorAll('#dop-list > div').forEach(function(div){
        if (div.dataset.selected === '1' && div.dataset.itemId) ids.push(div.dataset.itemId);
      });
      // fallback: собрать все img[data-id] с outline
      if (!ids.length) {
        win.querySelectorAll('img[data-id]').forEach(function(img){
          var p = img.closest('div');
          if (!p) p = img.parentNode;
          if (p && (p.style.outline || (p.dataset && p.dataset.selected === '1'))) {
            var id = img.getAttribute('data-id') || img.getAttribute('data-st') || img.getAttribute('rel');
            if (id) ids.push(id);
          }
        });
      }

      if (!ids.length) {
        showQuickAlert('Внимание', 'Не выбрано ни одного допа.');
        return;
      }

      // отправка одним запросом (use-many)
      await fetch('/player/json/use-many/', {
        method: 'POST',
        headers: {
          'content-type': 'application/x-www-form-urlencoded; charset=UTF-8',
          'x-requested-with': 'XMLHttpRequest'
        },
        body: 'ids=' + encodeURIComponent(ids.join(','))
      });

      // закрываем окно и перезагружаем/рефрешим контент
      win.remove();
      if (typeof AngryAjax !== 'undefined' && AngryAjax.reload) AngryAjax.reload();
      else location.reload();

    } catch(e) {
      console.error('collectAndUse error', e);
      showQuickAlert('Ошибка', 'Не удалось применить допы: ' + (e && e.message ? e.message : e));
    }
  }

  // Инициализация: создаём UI и слушатели
  function initEatDops(){
    try {
      ensureEatDopsUI();
    } catch(e){ console.warn('initEatDops failed', e); }
  }

  // Запускаем при загрузке и по завершению AJAX (если jQuery/AngryAjax есть)
  setTimeout(initEatDops, 900);
  try {
    if (window.jQuery) $(document).on('ajaxStop', function(){ setTimeout(initEatDops, 400); });
  } catch(e){}

  // Гарантия: если кто-то ещё где-то создаёт prepareDops на уровне iframe, попробуем перехватить повторные вставки:
  try {
    var observerTarget = (function(){ try { return getRealDoc().body } catch(e){ return null } })();
    if (observerTarget && typeof MutationObserver !== 'undefined') {
      var obs = new MutationObserver(function(muts){
        muts.forEach(function(m){
          // если появилось старое dops1formId или alert-main, удалим его
          m.addedNodes && m.addedNodes.forEach(function(node){
            try {
              if (node && node.id && (node.id === 'dops1formId' || node.id === 'alert-main')) node.remove();
            } catch(e){}
          });
        });
      });
      obs.observe(observerTarget, { childList: true, subtree: true });
      // не держим навсегда — отключим через 30 секунд
      setTimeout(function(){ try{ obs.disconnect(); }catch(e){} }, 30000);
    }
  } catch(e){}

  window.openDopsSelector = openDopsSelector;

})();
// ======= Конец патча eatDops =======





//вот тут начинается открытие нескольких предметов инвентаря


(function () {
  'use strict';

  function waitForGame() {
    const t = setInterval(() => {
      if (window.$ && document.querySelector('.equipment-cell')) {
        clearInterval(t);
        init();
      }
    }, 300);
  }

  function init() {

    class Inventory {
      inventory = {};

      async init() {
        const res = await fetch("/player/json/");
        const data = await res.json();
        this.inventory = data.inventory;
      }

      static async useMany(ids) {
        const res = await $.post("/player/json/use-many/", { ids });
        const data = JSON.parse(res);

        if (data.alerts && data.alerts.length > 0) {
          data.alerts.forEach((alert) => {
            console.log(alert.title, alert.text);
          });
        }

        return data;
      }

      static initMultiUI() {
        $('.equipment-cell .object-thumb img[data-type="usableitem"], .equipment-cell .object-thumb img[data-type="gift"]').each(
          function () {

            const isInit = $(this).attr("multi");
            if (isInit) return;
            $(this).attr("multi", true);

            const dataSt = $(this).attr("data-st");
            const imgSrc = $(this).attr("src");

            $(this).css({
              cursor: "pointer",
              background: "rgba(75, 75, 75, 0.1)",
              transition: "background 0.3s",
            });

            $(this).on("mouseover", function () {
              $(this).css({ background: "rgba(155, 155, 155, 0.6)" });
            });

            $(this).on("mouseout", function () {
              $(this).css({ background: "rgba(75, 75, 75, 0.1)" });
            });

            $(this).on("click", async function () {
              const maxCount = $(this).next().text().replace(/#/g, "");
              const c = prompt("Количество?", maxCount);
              if (!c || isNaN(c)) return;

              const count = parseInt(c, 10);
              const inventory = new Inventory();

              await inventory.init();

              let item = Object.values(inventory.inventory).find(
                (i) => i.standard_item === dataSt
              );

              if (!item) {
                console.log("Item not found", dataSt);
                return;
              }

              let used = 0;

              if (item.type === "gift") {
                let remaining = count;

                while (remaining > 0) {
                  await inventory.init();

                  const giftItem = Object.values(inventory.inventory).find(
                    (i) => i.standard_item === dataSt
                  );

                  if (!giftItem) break;

                  const response = await fetch(
                    `/player/json/opengift/${giftItem.id}/`,
                    {
                      method: "GET",
                      credentials: "include",
                      headers: {
                        "x-requested-with": "XMLHttpRequest",
                      },
                    }
                  );

                  const result = await response.json();

                  if (!response.ok || result?.result === 0) break;

                  used++;
                  console.log(`(${used}) open`, giftItem.name);

                  remaining--;
                }

              } else {
                const stack = Object.values(item.stackList);
                let remaining = count;
                const idsToUse = [];

                for (const [, qty, , itemId] of stack) {
                  if (remaining <= 0) break;
                  const useCount = Math.min(qty, remaining);

                  for (let i = 0; i < useCount; i++) {
                    idsToUse.push(itemId);
                  }

                  remaining -= useCount;
                }

                await Promise.all(
                  idsToUse.map(async (id) => {
                    await Inventory.useMany([id]);
                    used++;
                    console.log(`(${used}) use item`);
                  })
                );
              }

              location.reload();
            });
          }
        );
      }
    }

    // старт
    Inventory.initMultiUI();
    console.log("[Inventory] loaded");
      new MutationObserver(() => Inventory.initMultiUI())
.observe(document.body,{
    childList:true,
    subtree:true
});
  }

  waitForGame();

})();function reinitMultiUI() {
  try {
    if (window.Inventory && Inventory.initMultiUI) {
      Inventory.initMultiUI();
      console.log("[MultiUI] reinit");
    }
  } catch (e) {}
}




//Тут скрипт на закрытие алертов


function initBatchAlertCloser() {
  function handleNewAlert($alert) {
    if (localStorage["mw_showAlerts"] === "false") {
      const $button = $alert.find('.button span[onclick*="alertAction"]');
      if ($button.length) {
        const match = $button.attr("onclick").match(/alertAction\(['"]([^'"]+)['"]/);
        if (match && match[1]) alertAction(match[1], "close", null);
      }
      $alert.hide();
      return;
    }

    applyBatchClose();
  }

  function applyBatchClose() {
    const $alerts = $(".alert.infoalert:visible");
    if ($alerts.length < 2) return;

    $alerts.each(function () {
      const $cross = $(this).find(".close-cross");
      if ($cross.attr("data-batch-hooked")) return;
      $cross.attr("data-batch-hooked", "1");

      $cross.text("ЗАКРЫТЬ").css({
        color: "red",
        fontWeight: "bold",
        fontSize: "11px",
        cursor: "pointer",
        whiteSpace: "nowrap",
      });

      $cross.attr("onclick", null);
      $cross.off("click").on("click", function (e) {
        e.preventDefault();
        e.stopPropagation();

        const $allAlerts = $(".alert.infoalert:visible");
        $allAlerts.each(function () {
          const $button = $(this).find('.button span[onclick*="alertAction"]');
          if ($button.length) {
            const match = $button.attr("onclick").match(/alertAction\(['"]([^'"]+)['"]/);
            if (match && match[1]) alertAction(match[1], "close", null);
          }
        });
        $allAlerts.hide();
      });
    });
  }

  $(document).ready(applyBatchClose);

  new MutationObserver(function (mutations) {
    mutations.forEach(function (mutation) {
      mutation.addedNodes.forEach(function (node) {
        if ($(node).hasClass("alert") && $(node).hasClass("infoalert")) {
          handleNewAlert($(node));
        }
      });
    });
  }).observe(document.body, { childList: true, subtree: true });

  $(document).ajaxStop(applyBatchClose);
}

initBatchAlertCloser();

//Тут скрипт акульи

(async function () {
  var utils_ = (() => {
    var ke = Object.defineProperty;
    var Yt = Object.getOwnPropertyDescriptor;
    var Zt = Object.getOwnPropertyNames;
    var Qt = Object.prototype.hasOwnProperty;
      // Функция для поиска ID предмета по названию картинки в инвентаре боя
// Функция для поиска ID предмета по названию картинки в инвентаре боя
// Функция для поиска ID предмета по названию картинки в инвентаре боя
// Функция для поиска ID предмета по названию картинки
function findItemByImage(imageName) {
    let items = document.querySelectorAll('.fight-slots label img, #fight-actions label img');
    for (let img of items) {
        let src = img.getAttribute('src') || "";
        if (src.toLowerCase().endsWith(imageName.toLowerCase())) {
            return img.getAttribute('data-id');
        }
    }
    return null;
}

// Отдельная функция для броска утки (или любого другого предмета)
async function throwDuck() {
    let duckId = findItemByImage("duck.png");
    if (duckId) {
        console.log(`[AUTO] Found Duck with ID: ${duckId}. Throwing it...`);

        // Прямой запрос броска гранаты, как ты просил
        let fightUrl = window.location.href;
        let referrerPath = new URL(fightUrl).pathname;

        await fetch(new URL(window.location.href).origin + "/fight/", {
            headers: {
                "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
                "x-requested-with": "XMLHttpRequest"
            },
            body: `action=useitem&json=1&target=${duckId}&__referrer=${encodeURIComponent(referrerPath)}&return_url=${encodeURIComponent(referrerPath)}`,
            method: "POST",
            credentials: "include"
        });

        // Пауза чтобы сервер успел обработать
        await At(0.3);
        return true;
    } else {
        console.log("[AUTO] Duck not found in fight actions.");
        return false;
    }
}
async function throwHelmet(){

    let helmetId =
        findItemByImage("helmet_mf1.png");


    if(!helmetId){

        helmetId =
            findItemByImage("helmet.png");

    }


    if(helmetId){

        console.log(
            "[AUTO] Found Helmet ID:",
            helmetId
        );


        let fightUrl = window.location.href;

        let referrerPath =
            new URL(fightUrl).pathname;



        await fetch(
            new URL(window.location.href).origin + "/fight/",
            {
                headers:{
                    "content-type":
                    "application/x-www-form-urlencoded; charset=UTF-8",

                    "x-requested-with":
                    "XMLHttpRequest"
                },

                body:
                `action=useitem&json=1&target=${helmetId}&__referrer=${encodeURIComponent(referrerPath)}&return_url=${encodeURIComponent(referrerPath)}`,

                method:"POST",

                credentials:"include"
            }
        );


        await At(0.3);


        return true;

    }


    console.log(
        "[AUTO] Helmet not found"
    );


    return false;

}
    var en = (e, t) => {
        for (var n in t) ke(e, n, { get: t[n], enumerable: !0 });
      },
      tn = (e, t, n, o) => {
        if ((t && typeof t == "object") || typeof t == "function")
          for (let r of Zt(t))
            !Qt.call(e, r) &&
              r !== n &&
              ke(e, r, {
                get: () => t[r],
                enumerable: !(o = Yt(t, r)) || o.enumerable,
              });
        return e;
      };
    var nn = (e) => tn(ke({}, "__esModule", { value: !0 }), e);
    var mo = {};
    en(mo, {
      BANNED_CARS_RIDES_IDS: () => Ne,
      DOPINGS_DATA_ST: () => pe,
      EXCEPTION_CARS: () => re,
      EXCEPTION_PLANES_AND_BOATS_RIDES_IDS: () => yt,
      HEADERS: () => et,
      LEGACY_initGroupFightLogs: () => Gt,
      PLANES_AND_BOATS_RIDES_IDS: () => Y,
      aIsGroupFight: () => Me,
      attackByCriteria: () => K,
      attackOrReschedule: () => ut,
      attackPlayer: () => ie,
      attackRandom: () => _n,
      autoPilot: () => fo,
      boostClan: () => Xe,
      buyCasinoTokens: () => po,
      carBringup: () => bt,
      carBringupMode: () => H,
      chaoticFightMode: () => Re,
      checkBronikPieces: () => O,
      checkBubble: () => dt,
      checkCarTank: () => He,
      checkInjury: () => Ue,
      checkVictimWorthy: () => ft,
      convertPlayerUrlToId: () => Te,
      createButton: () => T,
      createPopover: () => Z,
      delay: () => M,
      drawTimers: () => tt,
      dungeonSpeedUp: () => Ze,
      eatSilly: () => Ae,
      eatSnickers: () => fe,
      farm: () => Fe,
      farmEnemies: () => de,
      farmVictims: () => je,
      fightMode: () => Ce,
      fillCarTank: () => Oe,
      filterLogs: () => rn,
      formatNumber: () => W,
      formatTime: () => k,
      fuelAllCars: () => xn,
      gatherStats: () => sn,
      getAlleyCooldown: () => D,
      getElementsOnThePage: () => h,
      getGarageRides: () => Ee,
      getMoscowTime: () => V,
      getPlayerId: () => te,
      getTodayScore: () => an,
      handlePvpFight: () => P,
      handleSmurfFight: () => ue,
      handleUI: () => $e,
      heal: () => it,
      init: () => go,
      joinBankRobbery: () => ln,
      joinChaoticFight: () => Le,
      joinDeps: () => ht,
      joinGypsy: () => qe,
      joinProt: () => ze,
      joinSiri: () => mt,
      kubovichSpeedUp: () => Je,
      makeTurn: () => mn,
      mapDataStToDataId: () => _e,
      metroWorkMode: () => oe,
      neftLeninSpeedUp: () => Ye,
      parseHtml: () => B,
      patrolMode: () => N,
      phoneSpeedUp: () => zt,
      placeHuntOrder: () => pn,
      playGypsy: () => me,
      player: () => Kt,
      protMode: () => Tn,
      redrawMain: () => xe,
      renderCandyCountdown: () => ve,
      renderNavbar: () => Ke,
      renderPanel: () => We,
      resetAlleyCooldown: () => gn,
      restoreHP: () => A,
      scrapeStat: () => ot,
      sendAlert: () => j,
      sendCars: () => vt,
      sendMessage: () => st,
      sendPlanesAndBoats: () => xt,
      sendRide: () => De,
      shouldAttack: () => un,
      showAlert: () => Qe,
      signUpForDeps: () => Pe,
      signUpForSiri: () => ge,
      smackMyBitchUp: () => pt,
      smurfInit: () => Jt,
      sortGarage: () => Ge,
      startPatrol: () => lt,
      strToHtml: () => U,
      takeDailyDose: () => cn,
      timeToMs: () => on,
      trackAndAttackRat: () => gt,
      trackRatMode: () => R,
      tradeAllSiri: () => Ie,
      undressItem: () => uo,
      useDopings: () => Se,
      useItem: () => ne,
      waitForCooldown: () => he,
      watchTv: () => dn,
      workMode: () => E,
      zodiacMode: () => Q,
    });
    var nt = [
      "no_problem",
      "\u041C\u0443\u043B\u044C\u0442\u0438\u043C\u0443\u043B\u044C\u0442",
      "Pedovka",
      "laaza",
      "\u041A\u0440\u044B\u043C\u0441\u043A\u0438\u0439",
      "\u041C03\u041C15",
      "\u041C\u043E\u0440\u043E\u0437",
      "-Limbo-",
      "\u0421\u0410\u041D\u042F \u0411\u041E\u0421\u0421",
      "\u0421\u0438\u044F\u043D\u0438\u0435_\u0421\u0435\u0432\u0435\u0440\u0430",
      "\u0422\u043E\u043B\u044F\u043D\u0438\u0449\u0435",
      "Nasty04",
      "\u0432\u0430\u0441\u0441\u0430\u0431\u0438",
      "Cr3pEr",
      "John Shepard",
      "TviGal",
      "Mass Effect",
      "Dorfman",
      "\u041F\u043B\u0435\u043C\u044F \u0422\u0435\u043D\u0435\u0439keklol",
      "huh",
      "-NIDIN-",
      "\u0422\u0443\u043C\u0430\u043D",
      "Jktu333",
      "\u0421\u0438\u044F\u043D\u0438\u0435_\u0421\u0435\u0432\u0435\u0440\u0430",
      "\u0412\u0438\u043B\u0438\u043D\u0440\u0438",
      "\u041D\u0435\u0431\u044B\u043B\u0438\u0446\u0430",
      "\u041B\u0438\u0441\u043A0",
      "Andrey_s",
      "Shadow",
      "Phantom_of_Opera",
      "Nightwish",
      "\u0428\u0415\u0420\u0418\u0414\u0410\u041D",
      "Vulcan",
      "Viruspro",
      "Mamen",
      "\u0411\u0443\u0439\u043D\u044B\u0439",
    ];
    var le = window.$;
    function on(e) {
      let t = e.split(":").map(Number),
        n = 0,
        o = 0,
        r = 0;
      return (
        t.length === 3
          ? ((n = t[0]), (o = t[1]), (r = t[2]))
          : t.length === 2
          ? ((o = t[0]), (r = t[1]))
          : t.length === 1 && (r = t[0]),
        (n * 3600 + o * 60 + r) * 1e3
      );
    }
    function V() {
      return new Date(
        new Date().toLocaleString("en-US", { timeZone: "Europe/Moscow" })
      );
    }
    function k(e) {
      let t = Math.floor(e / 3600),
        n = Math.floor((e % 3600) / 60),
        o = e % 60;
      return [
        t > 0 ? String(t).padStart(2, "0") : null,
        String(n).padStart(2, "0"),
        String(o).padStart(2, "0"),
      ]
        .filter(Boolean)
        .join(":");
    }
    function W(e) {
      return (
        (e = `${e}`.split(",").join("")),
        Math.abs(e) >= 1e9
          ? Math.floor((e / 1e9) * 10) / 10 + "B"
          : Math.abs(e) >= 1e6
          ? Math.floor((e / 1e6) * 10) / 10 + "M"
          : Math.abs(e) >= 1e3
          ? Math.floor((e / 1e3) * 10) / 10 + "K"
          : e.toString()
      );
    }
    function M(e = 1) {
      return new Promise((t) => setTimeout(t, e * 1e3));
    }
    async function h(e, t) {
      let n = new URL(window.location.href).origin,
        o = t.startsWith("/") ? t : "/" + t,
        a = await (await fetch(n + o)).text(),
        c = B(a).querySelectorAll(e);
      if (c.length !== 0) return c.length === 1 ? c[0] : Array.from(c);
    }
    function B(e) {
      let t = new DOMParser(),
        n = e.replace(/\\&quot;/g, '"').replace(/\\"/g, '"');
      return t.parseFromString(n, "text/html");
    }
    function Te(e) {
      let t = e.match(/\player\/(\d+)\//);
      return t ? t[1] : null;
    }
    function te(e) {
      try {
        let t = e.querySelector(".fighter2 .user a").href;
        return Te(t);
      } catch {
        console.log("\u{1F6A7} Could not find player id");
      }
    }
    function rn(e = window.document) {
      return [...e.querySelectorAll("tr")]
        .filter(
          (r) =>
            r.querySelector("td.actions div.c")?.innerText ===
            "\u0412 \u0441\u043F\u0438\u0441\u043E\u043A \u0436\u0435\u0440\u0442\u0432"
        )
        .map((r) => {
          let a = +r
              .querySelector(".text .tugriki")
              .innerText.split(",")
              .join(""),
            s = r.querySelector(".user a").href;
          if (a > 3e5) return s;
        })
        .filter((r) => r)
        .map((r) => Te(r));
    }
    async function an() {
      return +(await h(".my .value b", "/rating/wins/")).innerText;
    }
    function U(e) {
      let t = document.createElement("div");
      return (t.innerHTML = e.trim()), t.firstChild;
    }
    async function ot(e) {
      let t = `#stats-accordion > dd:nth-child(2) > ul > li:nth-child(${e}) > div.label > span`;
      le(`${t}`).trigger("mouseenter"),
        await new Promise((y) => setTimeout(y, 250));
      let o = `#tooltip${e + 1}`,
        r = `${o} > h2`,
        a = le(r)[0]?.innerText;
      if (!a) return console.error(`Key not found for tooltip ${o}`), null;
      let s = `${o} > div > span:nth-child(1)`,
        c = le(s)[0]?.innerText || "",
        l = parseInt(c.split(":")[1].trim(), 10),
        d = `${o} > div > span:nth-child(3)`,
        p = le(d)[0]?.innerText || "",
        g = parseInt(p.split("+")[1].trim(), 10);
      return {
        [a]: {
          Персонаж: l || 0,
          ["\u0421\u0443\u043F\u0435\u0440" + a.toLowerCase()]: g || 0,
          Сумма: (l || 0) + (g || 0),
        },
      };
    }
    async function sn() {
      let e = {
        Дата: new Date().toLocaleDateString("ru-RU").replace(/\./g, "/"),
      };
      for (let t = 1; t <= 7; t++) {
        let n = await ot(t);
        n && Object.assign(e, n);
      }
      return e;
    }
    var pe = {
      heal: 51,
      pyani: 52,
      tvorog: 53,
      vitaminsHealth: 3397,
      pillsHealth: 3840,
      deMinerale: 3841,
      bomjori: 3381,
      kukuruza: [9904, 9905, 9906, 9907, 9908, 9909],
      pryaniki: [7375, 7376, 7377, 7378, 7379, 7380],
      pasta: [3551, 3552, 3553, 3554, 3555, 3556],
      caramels: [1209, 1210, 1211, 1212, 1213, 1214],
      cocktails: [2656, 2657, 2658, 2659, 2660, 2661],
      glupaya: 2872,
    };
    async function _e(e) {
      let t = Array.isArray(e) ? e : [e];
      return await Promise.all(
        t.map(async (o) =>
          (await h(`img[data-st="${o}"]`, "/player/"))?.getAttribute("data-id")
        )
      );
    }
    async function Se(e) {
      let t = await _e(e);
      await Promise.all(t.map((n) => ne(n)));
    }
    async function it() {
      await Se(pe.heal);
    }
    async function ne(e = "2474213164") {
      let n = await (
          await fetch(
            `${new URL(window.location.href).origin}/player/json/use/${e}/`
          )
        ).text(),
        { inventory: o } = JSON.parse(n);
      return o;
    }
    async function cn(e = !0) {
      let {
          bomjori: t,
          kukuruza: n,
          pryaniki: o,
          pasta: r,
          caramels: a,
          pillsHealth: s,
          vitaminsHealth: c,
          glupaya: l,
        } = pe,
        d = [...n, ...a, ...o, ...r, s, c, t, e ? l : null];
      await Promise.all(d.map((p) => Se(p)));
    }
    async function A() {
      await fetch(new URL(window.location.href).origin + "/player/checkhp/", {
        headers: {
          accept: "*/*",
          "accept-language": "en-GB,en;q=0.9",
          "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
          "sec-fetch-dest": "empty",
          "sec-fetch-mode": "cors",
          "sec-fetch-site": "same-origin",
          "x-requested-with": "XMLHttpRequest",
        },
        referrerPolicy: "strict-origin-when-cross-origin",
        body: "action=restorehp",
        method: "POST",
        mode: "cors",
        credentials: "include",
      });
    }
    async function Ae() {
      let e = await _e(pe.glupaya);
      await ne(e);
    }
    async function rt(e, t = "victim") {
      fetch(new URL(window.location.href).origin + "/phone/contacts/add/", {
        headers: {
          accept: "*/*",
          "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
          "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
          "sec-ch-ua": '"Chromium";v="131", "Not_A Brand";v="24"',
          "sec-ch-ua-mobile": "?0",
          "sec-ch-ua-platform": '"macOS"',
          "sec-fetch-dest": "empty",
          "sec-fetch-mode": "cors",
          "sec-fetch-site": "same-origin",
          "x-requested-with": "XMLHttpRequest",
        },
        referrer: new URL(window.location.href).origin + "/phone/contacts/add/",
        referrerPolicy: "strict-origin-when-cross-origin",
        body: `name=+${e}&clan=&info=&type=${t}&__ajax=1&return_url=%2Fphone%2Fcontacts%2Fadd%2F7178077%2F`,
        method: "POST",
        mode: "cors",
        credentials: "include",
      });
    }
    async function at(e, t) {
      console.log(`\u{1F525} Removing ${e} from contacts.`),
        await fetch(new URL(window.location.href).origin + "/phone/contacts/", {
          headers: {
            accept: "*/*",
            "accept-language": "en-GB,en;q=0.9",
            "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
            "sec-ch-ua": '"Chromium";v="131", "Not_A Brand";v="24"',
            "sec-ch-ua-mobile": "?0",
            "sec-ch-ua-platform": '"macOS"',
            "sec-fetch-dest": "empty",
            "sec-fetch-mode": "cors",
            "sec-fetch-site": "same-origin",
            "x-requested-with": "XMLHttpRequest",
          },
          referrer:
            new URL(window.location.href).origin + "/phone/contacts/victims/",
          referrerPolicy: "strict-origin-when-cross-origin",
          body: `action=delete&id=${t}&nickname=+${e}&type=contact&__referrer=%2Fphone%2Fcontacts%2Fvictims%2F&return_url=%2Fphone%2Fcontacts%2Fvictims%2F`,
          method: "POST",
          mode: "cors",
          credentials: "include",
        });
    }
    async function st(e, t) {
      try {
        let n = (
          await h(
            'input[name="post_key"]',
            new URL(window.location.href).origin + "/phone/"
          )
        ).value;
        await fetch(
          new URL(window.location.href).origin + "/phone/messages/send/",
          {
            headers: {
              accept: "*/*",
              "accept-language": "en-GB,en;q=0.9",
              "content-type":
                "application/x-www-form-urlencoded; charset=UTF-8",
              "sec-ch-ua": '"Chromium";v="131", "Not_A Brand";v="24"',
              "sec-ch-ua-mobile": "?0",
              "sec-ch-ua-platform": '"macOS"',
              "sec-fetch-dest": "empty",
              "sec-fetch-mode": "cors",
              "sec-fetch-site": "same-origin",
              "x-requested-with": "XMLHttpRequest",
            },
            referrer:
              new URL(window.location.href).origin + "/phone/messages/send/",
            referrerPolicy: "strict-origin-when-cross-origin",
            body: `maxTextSize=10000&post_key=${n}&name=${e}&text=${t}&__ajax=1&return_url=%2Fphone%2F`,
            method: "POST",
            mode: "cors",
            credentials: "include",
          }
        ),
          showAlert("Phone \u2705", `Message sent to ${e}`);
      } catch {
        showAlert("Phone \u274C", "Could not send message"),
          console.log("Could not send message");
      }
    }
    async function E(e = 1) {
      async function t() {
        (await h("#workForm > div.time > span.error", "/shaurburgers/")) ||
          (await fetch(
            new URL(window.location.href).origin + "/shaurburgers/",
            {
              headers: {
                accept: "*/*",
                "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
                "content-type":
                  "application/x-www-form-urlencoded; charset=UTF-8",
                "sec-fetch-dest": "empty",
                "sec-fetch-mode": "cors",
                "sec-fetch-site": "same-origin",
                "x-requested-with": "XMLHttpRequest",
              },
              referrer: new URL(window.location.href).origin + "/shaurburgers/",
              referrerPolicy: "strict-origin-when-cross-origin",
              body: `action=work&time=${e}&__ajax=1&return_url=%2Fshaurburgers%2F`,
              method: "POST",
              mode: "cors",
              credentials: "include",
            }
          ));
      }
      let o = (
        await h("form.shaurburgers-work td#shaurma.value", "/shaurburgers/")
      )?.getAttribute("timer");
      if (o) {
        console.log(
          `\u23F1\uFE0F Shaurburgers work cooldown. Retry in ${k(o)}.`
        ),
          setTimeout(async () => await E(e), (o + 5) * 1e3);
        return;
      }
      await t(e), setTimeout(async () => E(e), 60.05 * 60 * 1e3);
    }
    async function N(e = 10) {
      try {
        let t = $(await h("form#patrolForm", "/alley/"));
        if (
          t.find(".timeleft").text() ===
          "\u041D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F \u0412\u044B \u0443\u0436\u0435 \u0438\u0441\u0442\u0440\u0430\u0442\u0438\u043B\u0438 \u0432\u0441\u0435 \u0432\u0440\u0435\u043C\u044F \u043F\u0430\u0442\u0440\u0443\u043B\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u044F."
        ) {
          let r = Math.floor(
            (new Date(
              new Date().toLocaleString("en-US", { timeZone: "Europe/Moscow" })
            ).setHours(24, 1, 0, 0) -
              new Date()) /
              1e3
          );
          return (
            console.log(`\u23F0 Patrol is over. Retrying in ${k(r)}`),
            setTimeout(async () => await N(e), r * 1e3)
          );
        }
        let o = t?.find("td.value")?.attr("timer");
        if (o) {
          console.log(
            `\u23F1\uFE0F\u2744\uFE0F Patrol cooldown. Retry in ${k(o)}.`
          ),
            setTimeout(async () => await N(e), (+o + 3) * 1e3);
          return;
        }
        console.log(`[\u{1F694}] Patrol Mode (${e} minutes).`),
          await lt(e),
          setTimeout(() => N(e), e * 60 * 1e3 + 3e3);
      } catch (t) {
        console.log(
          `Could not start patrol mode
`,
          t
        );
      }
    }
    async function ln() {
      let e = await h('.bank-robbery input[name="fight"]', "/bank/");
    }
    async function pn(e) {
      e || (e = nt),
        e.forEach(async (t) => {
          await fetch(
            new URL(window.location.href).origin + "/huntclub/zakaz/",
            {
              headers: {
                accept: "*/*",
                "accept-language": "en-GB,en;q=0.9",
                "content-type":
                  "application/x-www-form-urlencoded; charset=UTF-8",
                "x-requested-with": "XMLHttpRequest",
              },
              body: `player=7059277&nickname=${t}&comment=&award=${
                +player.level * 100
              }&vip=on&__ajax=1&return_url=%2Fhuntclub%2F`,
              method: "POST",
            }
          );
        });
    }
    async function lt(e = 10, t = 1) {
      await fetch(new URL(window.location.href).origin + "/alley/", {
        headers: {
          accept: "*/*",
          "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
          "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
          "sec-fetch-dest": "empty",
          "sec-fetch-mode": "cors",
          "sec-fetch-site": "same-origin",
          "x-requested-with": "XMLHttpRequest",
        },
        referrer: new URL(window.location.href).origin + "/alley/",
        referrerPolicy: "strict-origin-when-cross-origin",
        body: `action=patrol&region=${t}&time=${e}&__ajax=1&return_url=%2Falley%2F`,
        method: "POST",
        mode: "cors",
        credentials: "include",
      }),
        await fetch(new URL(window.location.href).origin + "/desert/"),
        await fetch(new URL(window.location.href).origin + "/desert/rob/");
    }
    async function dn() {
      await fetch(new URL(window.location.href).origin + "/alley/", {
        headers: {
          accept: "*/*",
          "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
          "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
          "sec-fetch-dest": "empty",
          "sec-fetch-mode": "cors",
          "sec-fetch-site": "same-origin",
          "x-requested-with": "XMLHttpRequest",
        },
        referrer: new URL(window.location.href).origin + "/alley/",
        referrerPolicy: "strict-origin-when-cross-origin",
        body: "action=patriottv&time=1&__ajax=1&return_url=%2Falley%2F",
        method: "POST",
        mode: "cors",
        credentials: "include",
      });
    }
    function Co() {
      let e = AngryAjax.getCurrentUrl();
      return /^\/fight\/\d+\/?$/.test(e);
    }
    async function pt() {
      await ie(7362678), await ie(7241223);
    }
    async function ue() {
      try {
        let e = await D();
        if (e && e > 0) {
          console.log(`[SMURF] Alley Cooldown ${k(e + 5)}`),
            setTimeout(async () => await ue(), (e + 5) * 1e3);
          return;
        }
        await A(),
          await pt(),
          await K({
            criteria: "type",
            minLvl: +player.level + 4,
            maxLvl: +player.level + 6,
          }),
          (e = await D()),
          console.log(`[SMURF] Attack again in ${k(e + 5)}`),
          setTimeout(async () => await ue(), 1e3 * (e + 5));
      } catch (e) {
        console.log(
          `Could not handle smurf fight
`,
          e
        );
      }
    }
    async function dt(e, t = 0, ...n) {
      try {
        let o = document.querySelector(
            "#personal > a.bubble > span > span.string"
          ),
          r = o.querySelector("span.text").innerText;
        if (
          r ===
          "\u0417\u0430\u0434\u0435\u0440\u0436\u0430\u043D \u0437\u0430 \u0431\u043E\u0438"
        )
          console.log(
            "\u0417\u0430\u0434\u0435\u0440\u0436\u0430\u043D \u0437\u0430 \u0431\u043E\u0438. \u041D\u0430\u043B\u0430\u0436\u0438\u0432\u0430\u044E \u0441\u0432\u044F\u0437\u0438..."
          ),
            await fetch(
              new URL(window.location.href).origin + "/police/relations/"
            ),
            AngryAjax.goToUrl("/alley/");
        else if (
          r ===
          "\u041E\u0436\u0438\u0434\u0430\u043D\u0438\u0435 \u0431\u043E\u044F"
        )
          try {
            let a = +o.querySelector("span.timeleft").getAttribute("timer");
            return (
              console.log(
                r,
                `
\u041F\u0440\u043E\u0431\u0443\u044E \u0437\u0430\u043D\u043E\u0432\u043E \u0447\u0435\u0440\u0435\u0437: `,
                a
              ),
              setTimeout(() => e(...n), (a + t) * 1e3),
              !0
            );
          } catch (a) {
            return (
              console.log(
                `Waiting for fight. Time unknown... skipping...
`,
                a
              ),
              !1
            );
          }
      } catch {
        return (
          console.log(`[\u2705] All checks passed.
`),
          !1
        );
      }
    }
    async function ut(e, t = 0, n = {}) {
      if (await Me())
        return (
          console.log(
            "\u{1F6A8} \u0418\u0434\u0435\u0442 \u0433\u0440\u0443\u043F\u043F\u043E\u0432\u043E\u0439 \u0431\u043E\u0439, \u043F\u0440\u043E\u0431\u0443\u044E \u0437\u0430\u043D\u043E\u0432\u043E \u0447\u0435\u0440\u0435\u0437 \u043C\u0438\u043D\u0443\u0442\u0443..."
          ),
          setTimeout(() => {
            AngryAjax.goToUrl("/alley/"), e(n);
          }, (60 + t) * 1e3),
          !0
        );
      let r = await D();
      return r
        ? (console.log(
            `\u23F1\uFE0F \u041A\u0443\u043B\u0434\u0430\u0443\u043D \u0432 \u0437\u0430\u043A\u043E\u0443\u043B\u043A\u0430\u0445. \u041F\u0440\u043E\u0431\u0443\u044E \u0447\u0435\u0440\u0435\u0437 ${k(
              r
            )}.`
          ),
          setTimeout(() => e(n), (r + t) * 1e3),
          !0)
        : !1;
    }
    async function je() {
      if (await he(je)) return;
      console.log("\u{1F37C} Searching for victims...");
      let t = await (
          await fetch(
            new URL(window.location.href).origin + "/alley/search/type/",
            {
              headers: {
                accept: "*/*",
                "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
                "content-type":
                  "application/x-www-form-urlencoded; charset=UTF-8",
                "sec-fetch-dest": "empty",
                "sec-fetch-mode": "cors",
                "sec-fetch-site": "same-origin",
                "x-requested-with": "XMLHttpRequest",
              },
              referrer:
                new URL(window.location.href).origin + "/alley/search/type/",
              referrerPolicy: "strict-origin-when-cross-origin",
              body: "type=victim&werewolf=0&nowerewolf=1&__ajax=1&return_url=%2Falley%2F",
              method: "POST",
              mode: "cors",
              credentials: "include",
            }
          )
        ).text(),
        { content: n } = JSON.parse(t),
        o = B(n),
        r = te(o);
      if (!r) return console.log("\u{1F50E} Could not find victim.");
      console.log("\u{1F50E} Found victim:", r);
      let a = await ie(r);
      return (
        a && (console.log("\u2705 Fight completed. ", a), await ft(a)),
        setTimeout(() => je(), 5.1 * 60 * 1e3)
      );
    }
    async function de(e = 5) {
      if (await he(de)) return;
      let n = await (
          await fetch(
            new URL(window.location.href).origin + "/alley/search/type/",
            {
              headers: {
                accept: "*/*",
                "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
                "content-type":
                  "application/x-www-form-urlencoded; charset=UTF-8",
                "sec-fetch-dest": "empty",
                "sec-fetch-mode": "cors",
                "sec-fetch-site": "same-origin",
                "x-requested-with": "XMLHttpRequest",
              },
              referrer:
                new URL(window.location.href).origin + "/alley/search/type/",
              referrerPolicy: "strict-origin-when-cross-origin",
              body: "type=enemy&werewolf=0&__ajax=1&return_url=%2Falley%2F",
              method: "POST",
              mode: "cors",
              credentials: "include",
            }
          )
        ).text(),
        { content: o } = JSON.parse(n),
        r = B(o),
        a = te(r);
      if (!a)
        return (
          console.log(
            "\u{1F50E} Could not find enemy, searching again in 1 minute..."
          ),
          setTimeout(() => de(), 60 * 1e3)
        );
      console.log("\u{1F94A} Found enemy, attacking:", a),
        (await ie(a)) &&
          (console.log("\u2705 Fight completed. Searching again in 5 minutes."),
          setTimeout(() => de(), e * 60 * 1e3));
    }
    function un(e, t = 10) {
      let n = [...e.querySelectorAll(".fighter2-cell .stats > .stat span.num")]
        .slice(0, -1)
        .map((r) => +r.innerText)
        .reduce((r, a) => r + a, 0);
      return [...e.querySelectorAll(".fighter1-cell .stats > .stat span.num")]
        .slice(0, -1)
        .map((r) => +r.innerText)
        .reduce((r, a) => r + a, 0) -
        n <
        t
        ? (console.log("Opponent too strong, looking for another opponent."),
          !1)
        : !0;
    }
    async function ft(e) {
      let n = await (
          await fetch(new URL(window.location.href).origin + "/fight/" + e)
        ).text(),
        r = new DOMParser().parseFromString(n, "text/html");
      try {
        let a = +r
            .querySelector(".result .tugriki")
            .innerText.split(",")
            .join(""),
          s = r.querySelector(".fighter2 .user a").innerHTML.slice(1);
        if (
          (console.log(`\u{1F50E} Loot: ${a} \u{1F4B5} from opponent: ${s} `),
          a < 2e5)
        ) {
          let c = r.querySelector(".fighter2 .user a").innerHTML.slice(1),
            l = te(r);
          await at(c, l);
        } else a > 3e5 && (await rt(s, "victim"));
        return e;
      } catch (a) {
        console.log("Fight not found", a);
      }
      return !1;
    }
    async function O() {
      try {
        let t = (
            await h(
              "#content > div > table > tbody > tr > td:nth-child(1) > div > div > div.change-area > div.exchange > div.get > div > div > img",
              "/factory/build/bronevik/"
            )
          ).getAttribute("alt"),
          o = +(
            await h(
              "#content > div > table > tbody > tr > td:nth-child(1) > div > div > div.change-area > div.cooldown-wrapper > span.cooldown",
              "/factory/build/bronevik/"
            )
          ).getAttribute("endtime");
        if (
          [
            "\u043A\u0440\u0430\u0441\u043D\u044B\u0439 \u0441\u0442\u044F\u0433",
            "\u0434\u0443\u0445 \u0440\u0435\u0432\u043E\u043B\u044E\u0446\u0438\u0438",
            "\u0433\u0443\u0441\u0435\u043D\u0438\u0446\u044B",
            "\u043D\u0430\u043A\u043B\u0435\u0439\u043A\u0438 \u0441 \u043B\u043E\u0437\u0443\u043D\u0433\u0430\u043C\u0438",
            "\u0441\u0442\u0430\u043D\u043A\u043E\u0432\u044B\u0439 \u043F\u0443\u043B\u0435\u043C\u0435\u0442",
          ].includes(t.toLowerCase())
        )
          return (
            showAlert(
              "\u{1F6A9} \u0411\u0440\u043E\u043D\u0435\u043F\u043E\u0435\u0437\u0434 \u0420\u0435\u0432\u043E\u043B\u044E\u0446\u0438\u0438",
              ` \u041F\u043E\u043A\u0443\u043F\u0430\u044E \u0434\u0435\u0442\u0430\u043B\u044C! (${t} \u2705)
\u041F\u0440\u043E\u0431\u0443\u044E \u0437\u0430\u043D\u043E\u0432\u043E \u0447\u0435\u0440\u0435\u0437 10 \u043C\u0438\u043D\u0443\u0442.`
            ),
            await fetch(
              new URL(window.location.href).origin + "/factory/exchange/",
              {
                headers: {
                  accept: "*/*",
                  "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
                  "content-type":
                    "application/x-www-form-urlencoded; charset=UTF-8",
                  "x-requested-with": "XMLHttpRequest",
                },
                referrer:
                  new URL(window.location.href).origin +
                  "/factory/build/bronevik/",
                referrerPolicy: "strict-origin-when-cross-origin",
                body: "action=exchange&code=bronevik&__referrer=%2Ffactory%2Fbuild%2Fbronevik%2F&return_url=%2Ffactory%2Fbuild%2Fbronevik%2F",
                method: "POST",
                mode: "cors",
                credentials: "include",
              }
            ),
            setTimeout(O, 2e3)
          );
        let a = o * 1e3 - Date.now() + 3e3;
        a && a > 0
          ? (showAlert(
              "\u{1F6A9} \u0411\u0440\u043E\u043D\u0435\u043F\u043E\u0435\u0437\u0434 \u0420\u0435\u0432\u043E\u043B\u044E\u0446\u0438\u0438",
              ` \u041D\u0435 \u043D\u0430\u0448\u0435\u043B \u043D\u0443\u0436\u043D\u0443\u044E \u0434\u0435\u0442\u0430\u043B\u044C. (\u043F\u0440\u043E\u043F\u0443\u0441\u043A\u0430\u044E ${t})
\u041F\u0440\u043E\u0431\u0443\u044E \u0437\u0430\u043D\u043E\u0432\u043E \u0447\u0435\u0440\u0435\u0437 ${k(
                Math.floor(a / 1e3)
              )}.`
            ),
            setTimeout(O, a))
          : await O();
      } catch (e) {
        showAlert(
          "\u041E\u0448\u0438\u0431\u043A\u0430!",
          `[\u{1F6A9}] \u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043D\u0430\u0439\u0442\u0438 \u0434\u0435\u0442\u0430\u043B\u044C.
 \u0421\u043C\u043E\u0442\u0440\u0438 \u043A\u043E\u043D\u0441\u043E\u043B\u044C.`
        ),
          console.log(
            `[\u{1F6A9}] Could not find Bronik piece.
`,
            e
          ),
          setTimeout(O(), 1e3);
      }
    }
    async function Ue() {
      return !!(await h(
        "#content > table.layout > tbody > tr > td.slots-cell > ul > li.avatar.avatar-back-12 > div.icons-place > a > i",
        "player/"
      ));
    }
    async function Ce({
      intervalMinutes: e,
      minLvl: t,
      maxLvl: n,
      criteria: o,
    }) {
      if (await Ue()) {
        console.log("\u{1F6A8} You have an injury. Skipping fight mode.");
        return;
      }
      await A(),
        console.log(`[\u{1F94A}] Fight mode started.
Searching by level (${t}-${n})`);
      try {
        await K({ minLvl: t, maxLvl: n });
      } catch {
        console.log(
          "\u{1F6A7} Could not find opponent. Retrying in 1 minute..."
        ),
          setTimeout(
            () => Ce({ intervalMinutes: e, minLvl: t, maxLvl: n, criteria: o }),
            60 * 1e3
          );
      }
      setTimeout(
        () => Ce({ intervalMinutes: e, minLvl: t, maxLvl: n, criteria: o }),
        e * 60 * 1e3
      );
    }
    async function R(e = 5) {
      try {
        if (await Ue()) {
          console.log("\u{1F6A8} You have an injury. Skipping rat mode.");
          return;
        }
        if (await dt(R, e)) {
          console.log("\u{1F6A8} You are busy. Skipping rat mode.");
          return;
        }
        let o = await h(
          "#content-no-rat > tbody > tr > td:nth-child(1) > div:nth-child(1) > div > div > p.holders > small",
          "/metro/"
        );
        if (o) {
          let s = +o.getAttribute("timer");
          return (
            console.log(`\u{1F400} Rat over. Retrying in ${k(s)}.`),
            setTimeout(() => R(e), (s + 2) * 1e3)
          );
        }
        if (AngryAjax.getCurrentUrl().includes("fight")) {
          let s = setInterval(groupFightMakeStep, 500);
          setTimeout(() => clearInterval(s), 4e3);
        }
        let r = await D();
        if (r) {
          console.log(`[\u{1F400} Track Rat] \u2744\uFE0F Alley Cooldown.
 Retrying in ${k(r)}`),
            setTimeout(() => R(), r * 1e3);
          return;
        }
        let a = (await h("#timer-rat-fight .value", "/metro/"))?.getAttribute(
          "timer"
        );
        if (a && +a > 0) {
          let s = +a;
          return (
            console.log(`[\u{1F400} Track Rat] Rat Cooldown.
Retrying in ${k(s)}.`),
            setTimeout(() => R(), s * 1e3)
          );
        }
        console.log("[\u{1F400} Track Rat] ATTACK!!1"),
          await A(),
          await gt(),
          setTimeout(() => R(), e * 60 * 1e3);
      } catch (t) {
        console.log(
          `[\u{1F400} Track Rat] Could not find rat.
`,
          t
        );
      }
    }
    async function gt() {
      await A(),
        await fetch(
          new URL(window.location.href).origin + "/metro/track-rat/",
          {
            headers: {
              accept: "*/*",
              "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
              "content-type":
                "application/x-www-form-urlencoded; charset=UTF-8",
              "sec-fetch-dest": "empty",
              "sec-fetch-mode": "cors",
              "sec-fetch-site": "same-origin",
              "x-requested-with": "XMLHttpRequest",
            },
            referrer: new URL(window.location.href).origin + "/metro/",
            referrerPolicy: "strict-origin-when-cross-origin",
            body: "__referrer=%2Fmetro%2F&return_url=%2Fmetro%2F",
            method: "POST",
            mode: "cors",
            credentials: "include",
          }
        ),
        await M(0.5),
        await fetch(
          new URL(window.location.href).origin + "/metro/fight-rat/",
          {
            headers: {
              accept: "*/*",
              "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
              "content-type":
                "application/x-www-form-urlencoded; charset=UTF-8",
              "sec-fetch-dest": "empty",
              "sec-fetch-mode": "cors",
              "sec-fetch-site": "same-origin",
              "x-requested-with": "XMLHttpRequest",
            },
            referrer: new URL(window.location.href).origin + "/metro/",
            referrerPolicy: "strict-origin-when-cross-origin",
            body: "__referrer=%2Fmetro%2F&return_url=%2Fmetro%2F",
            method: "POST",
            mode: "cors",
            credentials: "include",
          }
        ),
        await AngryAjax.goToUrl("/metro");
    }
    async function ct(e = "work") {
      await fetch(new URL(window.location.href).origin + "/metro/", {
        headers: {
          accept: "*/*",
          "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
          "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
          "x-requested-with": "XMLHttpRequest",
        },
        body: `action=${e}&__referrer=%2Fmetro%2F&return_url=%2Fmetro%2F`,
        method: "POST",
        mode: "cors",
        credentials: "include",
      });
    }
    async function fn() {
      await fetch(
        new URL(window.location.href).origin + "/alley/attack-npc/1/",
        {
          headers: {
            accept: "*/*",
            "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
            "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
            "x-requested-with": "XMLHttpRequest",
          },
          body: `player=${player.id}&__referrer=%2Fmetro%2F&return_url=%2Fmetro%2F`,
          method: "POST",
          mode: "cors",
          credentials: "include",
        }
      );
    }
    async function oe() {
      let t = (
        await h("#kopaem .process td#metrodig", "/metro/")
      )?.getAttribute("timer");
      if (t) {
        console.log(
          `[\u26CF\uFE0F Metro] Metro work cooldown. Retry in ${k(+t)}.`
        ),
          j({
            title:
              "\u0423\u0436\u0435 \u0432 \u043C\u0435\u0442\u0440\u043E \u26CF\uFE0F",
            img: "/@/images/pers/npc1_thumb.png",
            text: `\u0421\u043B\u0435\u0434\u0443\u044E\u0449\u0438\u0439 \u0441\u043F\u0443\u0441\u043A \u0447\u0435\u0440\u0435\u0437 ${k(
              +t
            )}.`,
          }),
          setTimeout(async () => await oe(), (+t + 3) * 1e3);
        return;
      }
      j({
        title:
          "\u041A\u043E\u043F\u0430\u0435\u043C \u0432\u0435\u0442\u043A\u0443 \u043C\u0435\u0442\u0440\u043E \u26CF\uFE0F",
        img: "/@/images/pers/npc1_thumb.png",
        text: "\u0421\u043B\u0435\u0434\u0443\u044E\u0449\u0438\u0439 \u0441\u043F\u0443\u0441\u043A \u0447\u0435\u0440\u0435\u0437 10:00.",
      }),
        await fn(),
        await ct("dig"),
        await ct("work"),
        setTimeout(async () => {
          await oe();
        }, 10.1 * 60 * 1e3);
    }
    async function K({
      minLvl = +player.level - 1,
      maxLvl = +player.level - 1,
      criteria = "level",
      performChecks = !0,
      werewolf = 0,
    } = {}) {
      if (
        performChecks &&
        (await ut(K, 0, { minLvl, maxLvl, criteria, performChecks, werewolf }))
      )
        return;
      let attackPayload = {
          level: `werewolf=${Number(
            werewolf
          )}&nowerewolf=${+!werewolf}&minlevel=${minLvl}&maxlevel=${maxLvl}&__ajax=1&return_url=%2Falley%2F`,
          type: `type=weak&=${Number(werewolf)}=${Number(
            werewolf
          )}&nowerewolf=${+!werewolf}&__ajax=1&return_url=%2Falley%2F`,
        },
        res = await fetch(
          `${new URL(window.location.href).origin}/alley/search/${criteria}/`,
          {
            headers: {
              "content-type":
                "application/x-www-form-urlencoded; charset=UTF-8",
              "sec-ch-ua": '"Chromium";v="131", "Not_A Brand";v="24"',
              "sec-fetch-mode": "cors",
              "x-requested-with": "XMLHttpRequest",
            },
            referrer:
              new URL(window.location.href).origin + "/alley/search/level/",
            referrerPolicy: "strict-origin-when-cross-origin",
            body: attackPayload[criteria],
            method: "POST",
            mode: "cors",
            credentials: "include",
          }
        ),
        data = await res.text(),
        htmlStr = await JSON.parse(data).content,
        doc = B(htmlStr);
      console.log(criteria, attackPayload[criteria]);
      let opponentName = doc.querySelector(".fighter2")?.innerText;
      if (!opponentName) return !1;
      let opponentLevel = +doc
          .querySelector(".fighter2 .level")
          ?.innerText.slice(1, -1),
        onclick = doc
          .querySelector("#content > div > div.button.button-fight > a")
          ?.getAttribute("onclick");
      if (
        criteria === "type" &&
        (opponentLevel < minLvl || opponentLevel > maxLvl)
      ) {
        console.log(
          "Opponent:",
          opponentName,
          opponentLevel,
          `
Level is too high or too low (${minLvl}-${maxLvl}). Retrying...`
        ),
          await K({ minLvl, maxLvl, criteria, performChecks, werewolf });
        return;
      }
      console.log("\u{1F94A} Found enemy, attacking:", opponentName),
        eval(onclick.split(";")[0]);
    }
    async function Fe(e = 25) {
      for (let t = 0; t < e; t++)
        await fe(),
          await K({
            minLvl: +player.level,
            maxLvl: +player.level,
            criteria: "level",
            performChecks: !1,
          }),
          await M(0.1);
    }
    async function fe() {
      if (player.energy >= 32) {
        console.log("Using tonus instead of snickers"), cooldownReset("tonus");
        return;
      }
      await fetch(new URL(window.location.href).origin + "/alley/", {
        headers: {
          accept: "application/json, text/javascript, */*; q=0.01",
          "accept-language": "en-GB,en;q=0.9",
          "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
          "x-requested-with": "XMLHttpRequest",
        },
        referrer: new URL(window.location.href).origin + "/alley/",
        referrerPolicy: "strict-origin-when-cross-origin",
        body: "action=rest_cooldown&code=snikers&ajax=true",
        method: "POST",
        mode: "cors",
        credentials: "include",
      });
    }
    async function gn() {
      if (player.energy >= 32) {
        console.log("Using tonus instead of snickers"), cooldownReset("tonus");
        return;
      } else jobShowTonusAlert();
    }
    async function ie(e, t = !1) {
      let o = await (
        await fetch(new URL(window.location.href).origin + "/alley/", {
          headers: {
            accept: "*/*",
            "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
            "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
            "sec-fetch-dest": "empty",
            "sec-fetch-mode": "cors",
            "sec-fetch-site": "same-origin",
            "x-requested-with": "XMLHttpRequest",
          },
          referrer:
            new URL(window.location.href).origin + "/alley/search/type/",
          referrerPolicy: "strict-origin-when-cross-origin",
          body: `action=attack&player=${e}&werewolf=${
            t ? 1 : 0
          }&useitems=0&__referrer=%2Falley%2Fsearch%2Ftype%2F&return_url=%2Falley%2Fsearch%2Ftype%2F`,
          method: "POST",
          mode: "cors",
          credentials: "include",
        })
      ).json();
      return o.return_url && o.return_url.includes("alley/fight/")
        ? new URL(window.location.href).origin + "" + o.return_url
        : null;
    }
    async function D() {
      try {
        let t = (
          await h("#alley-search-myself span.timer", "/alley/")
        ).getAttribute("timer");
        return +t < 0 ? !1 : +t;
      } catch {
        return console.log("\u{1F6A7} Could not find cooldown"), !1;
      }
    }
    async function Le() {
      await A(),
        AngryAjax.reload(),
        await fetch(new URL(window.location.href).origin + "/fight/", {
          headers: {
            accept: "*/*",
            "accept-language": "en-GB,en;q=0.9",
            "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
            "sec-fetch-dest": "empty",
            "sec-fetch-mode": "cors",
            "sec-fetch-site": "same-origin",
            "x-requested-with": "XMLHttpRequest",
          },
          referrer: new URL(window.location.href).origin + "/fight/",
          referrerPolicy: "strict-origin-when-cross-origin",
          body: "action=join+fight&fight=0&price=money&type=chaotic&__ajax=1&return_url=%2Falley%2F",
          method: "POST",
          mode: "cors",
          credentials: "include",
        }),
        await fetch(new URL(window.location.href).origin + "/fight/", {
          headers: {
            accept: "*/*",
            "accept-language": "en-GB,en;q=0.9",
            "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
            "sec-fetch-dest": "empty",
            "sec-fetch-mode": "cors",
            "sec-fetch-site": "same-origin",
            "x-requested-with": "XMLHttpRequest",
          },
          referrer: new URL(window.location.href).origin + "/fight/",
          referrerPolicy: "strict-origin-when-cross-origin",
          body: "action=join+fight&fight=0&price=huntbadge&type=chaotic&__ajax=1&return_url=%2Falley%2F",
          method: "POST",
          mode: "cors",
          credentials: "include",
        }),
        await fetch(new URL(window.location.href).origin + "/fight/", {
          headers: {
            accept: "*/*",
            "accept-language": "en-GB,en;q=0.9",
            "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
            "sec-fetch-dest": "empty",
            "sec-fetch-mode": "cors",
            "sec-fetch-site": "same-origin",
            "x-requested-with": "XMLHttpRequest",
          },
          referrer: new URL(window.location.href).origin + "/fight/",
          referrerPolicy: "strict-origin-when-cross-origin",
          body: "action=join+fight&fight=0&price=zub&type=chaotic&__ajax=1&return_url=%2Falley%2F",
          method: "POST",
          mode: "cors",
          credentials: "include",
        }),
        AngryAjax.reload();
    }
    async function Re() {
      function e() {
        let n = new Date(),
          o = { timeZone: "Europe/Moscow", hour12: !1 },
          r = new Intl.DateTimeFormat("en-US", {
            ...o,
            hour: "2-digit",
            minute: "2-digit",
          }).format(n),
          [a, s] = r.split(":").map(Number),
          c = a * 60 + s;
        return c >= 690 && c <= 1411;
      }
      if (!e()) return;
      console.log(
        "[\u{1F93A}] Chaotic fight mode. Waiting for the next scheduled fight..."
      );
      async function t() {
        let n = new Date(),
          o = n.getMinutes(),
          r = [14, 29, 44, 59].find((d) => o < d),
          a = r === void 0 ? n.getHours() + 1 : n.getHours(),
          s = r !== void 0 ? r : 14,
          c = new Date(n.getFullYear(), n.getMonth(), n.getDate(), a, s, 30),
          l = c.getTime() - n.getTime();
        showAlert(
          "\u0412\u0441\u0451 \u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u043E \u0441\u0434\u0435\u043B\u0430\u043B!",
          `\u0417\u0430\u043F\u0438\u0441\u044C \u043D\u0430 \u0445\u0430\u043E\u0442 \u0432 ${c.toUTCString()} (\u0447\u0435\u0440\u0435\u0437 ${k(
            Math.floor(l / 1e3)
          )})`
        ),
          l > 0
            ? setTimeout(async () => {
                await Le(), setTimeout(async () => await t(), 60 * 1e3);
              }, l)
            : (await Le(), setTimeout(async () => await t(), 60 * 1e3));
      }
      t();
    }
    async function mn(e = 10) {
      if (AngryAjax.getCurrentUrl().includes("fight"))
        for (let t = 0; t < e; t++) {
          let n = document.querySelector("#fight-actions > div.waiting");
          if (n) {
            console.log(n);
            return;
          }
          console.log(
            "\u041F\u0440\u043E\u043F\u0443\u0441\u043A\u0430\u044E \u0445\u043E\u0434..."
          ),
            groupFightMakeStep(),
            AngryAjax.reload(),
            await M(0.5);
        }
    }
    async function ge() {
      let e = [11, 15, 19, 23],
        t = V(),
        n = t.getHours(),
        o = e.find((c) => c > n) || e[0];
      o === e[0] && n > e[e.length - 1] && (o = e[0]);
      let r = V();
      o <= n && r.setDate(r.getDate() + 1);
      let a = player.nickname === "Toni Kroos" ? 58 : 57;
      r.setHours(o - 1, 59, a, 0);
      let s = r.getTime() - t.getTime();
      j({
        title:
          "\u0412\u0441\u0451 \u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u043E \u0441\u0434\u0435\u043B\u0430\u043B!",
        text: `\u0417\u0430\u043F\u0438\u0441\u044B\u0432\u0430\u044E\u0441\u044C \u043D\u0430 \u0418\u0418 \u0447\u0435\u0440\u0435\u0437 ${k(
          s / 1e3
        )}.<br><i>(\u0432 ${r.toLocaleTimeString("ru-RU")})</i>`,
        img: "/@/images/pers/man131_thumb.png",
      }),
        setTimeout(async () => await mt(), s),
        setTimeout(async () => {
          await ge();
        }, s + 20 * 1e3);
    }
    async function mt() {
      await A(),
        await fetch(
          new URL(window.location.href).origin + "/phone/call/joinPhoneBoss/",
          {
            headers: {
              accept: "application/json, text/javascript, */*; q=0.01",
              "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
              "content-type":
                "application/x-www-form-urlencoded; charset=UTF-8",
              "sec-ch-ua": '"Not A(Brand";v="8", "Chromium";v="132"',
              "sec-ch-ua-mobile": "?0",
              "sec-ch-ua-platform": '"macOS"',
              "sec-fetch-dest": "empty",
              "sec-fetch-mode": "cors",
              "sec-fetch-site": "same-origin",
              "x-requested-with": "XMLHttpRequest",
            },
            body: "ajax=1&slot=phone3&type=phoneboss3",
            method: "POST",
            mode: "cors",
            credentials: "include",
          }
        );
    }
    async function Pe() {
      let e = [12, 16, 20, 24],
        t = V(),
        n = t.getHours(),
        o = e.find((s) => s > n) || e[0];
      o === e[0] && n > e[e.length - 1] && (o = e[0]);
      let r = V();
      o <= n && r.setDate(r.getDate() + 1), r.setHours(o - 1, 50, 0, 0);
      let a = r.getTime() - t.getTime();
      j({
        title:
          "\u0412\u0441\u0451 \u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u043E \u0441\u0434\u0435\u043B\u0430\u043B!",
        img: "/@/images/pers/npc_dps_thumb.png",
        text: `\u0417\u0430\u043F\u0438\u0441\u044B\u0432\u0430\u044E\u0441\u044C \u043D\u0430 \u0414\u044D\u043F\u0441\u0430 \u0447\u0435\u0440\u0435\u0437 ${k(
          a / 1e3
        )}.<br> <i>(\u0432 ${r.toLocaleTimeString("ru-RU")})</i>`,
      }),
        setTimeout(async () => await ht(), a);
    }
    async function ht() {
      await A(),
        await fetch(
          new URL(window.location.href).origin + "/phone/call/joinPhoneBoss/",
          {
            headers: {
              accept: "application/json, text/javascript, */*; q=0.01",
              "content-type":
                "application/x-www-form-urlencoded; charset=UTF-8",
              "x-requested-with": "XMLHttpRequest",
            },
            body: "ajax=1&slot=phone2&type=phoneboss2",
            method: "POST",
            mode: "cors",
            credentials: "include",
          }
        );
    }
    async function qe() {
      let e = await h("#divSignInCampBattle ", "camp/gypsy/");
      if (!e)
        return (
          showAlert(
            "\u0411\u043E\u0439 \u0441 \u0412\u043E\u0436\u0434\u0435\u043C. \u2604\uFE0F",
            "\u041D\u0435\u0442\u0443 \u0431\u043E\u044F \u0432 \u0434\u0430\u043D\u043D\u044B\u0439 \u043C\u043E\u043C\u0435\u043D\u0442. \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u043F\u043E\u0437\u0436\u0435."
          ),
          !1
        );
      console.log(e),
        $.post(
          "/camp/gypsy/",
          { action: "gypsyJoinFight" },
          function (t) {
            t.return_url && (document.location.href = t.return_url),
              Gypsy.showError(t) || Gypsy.renderBattleState(t.battle);
          },
          "json"
        );
    }
    async function me() {
      await fetch(new URL(window.location.href).origin + "/camp/gypsy/", {
        headers: {
          accept: "application/json, text/javascript, */*; q=0.01",
          "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
          "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
          "x-requested-with": "XMLHttpRequest",
        },
        referrer: new URL(window.location.href).origin + "/camp/gypsy/",
        body: "action=gypsyStart&gametype=0",
        method: "POST",
        mode: "cors",
        credentials: "include",
      }),
        await fetch(new URL(window.location.href).origin + "/camp/gypsy/", {
          headers: {
            accept: "application/json, text/javascript, */*; q=0.01",
            "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
            "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
            "x-requested-with": "XMLHttpRequest",
          },
          referrer: new URL(window.location.href).origin + "/camp/gypsy/",
          body: "action=gypsyAuto",
          method: "POST",
          mode: "cors",
        }),
        AngryAjax.goToUrl("/camp/gypsy/");
    }
    function hn(e, t) {
      return (
        (e = e.toLowerCase()),
        Object.values(t).filter((n) => n.name.toLowerCase().includes(e))
      );
    }
    function wn(e) {
      return Object.values(e).map((t) => ({
        expiryDate: t[0],
        count: Number(t[1]),
        itemId: t[3],
      }));
    }
    async function yn(e) {
      await fetch(
        new URL(window.location.href).origin + "/phone/call/tradeItemView/",
        {
          headers: {
            accept: "application/json, text/javascript, */*; q=0.01",
            "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
            "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
            "sec-ch-ua": '"Not:A-Brand";v="24", "Chromium";v="134"',
            "sec-ch-ua-mobile": "?0",
            "sec-ch-ua-platform": '"macOS"',
            "sec-fetch-dest": "empty",
            "sec-fetch-mode": "cors",
            "sec-fetch-site": "same-origin",
            "x-requested-with": "XMLHttpRequest",
          },
          body: `ajax=1&item=${e}&slot=phone3`,
          method: "POST",
          mode: "cors",
          credentials: "include",
        }
      );
      let n = await (
          await fetch(
            new URL(window.location.href).origin + "/phone/call/giveItem/",
            {
              headers: {
                accept: "application/json, text/javascript, */*; q=0.01",
                "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
                "content-type":
                  "application/x-www-form-urlencoded; charset=UTF-8",
                "sec-fetch-mode": "cors",
                "sec-fetch-site": "same-origin",
                "x-requested-with": "XMLHttpRequest",
              },
              referrer: new URL(window.location.href).origin + "/phone/call",
              referrerPolicy: "strict-origin-when-cross-origin",
              body: "ajax=1&slot=phone3",
              method: "POST",
              mode: "cors",
              credentials: "include",
            }
          )
        ).text(),
        { prize: o } = JSON.parse(n);
      return console.log(o), $(`<div class="prize-container">${o}</div>`);
    }
    async function Ie() {
      let e = await ne(0),
        t = hn("\u0441\u0438\u0440\u0438", e)[0],
        n = wn(t.stackList);
      console.log(n);
      for (let o of n) for (let r = 0; r < o.count; r++) await yn(o.itemId);
    }
    async function wt() {
      let n = (
        await (
          await fetch(
            new URL(window.location.href).origin + "/casino/blackjack/",
            {
              method: "POST",
              headers: {
                accept: "application/json, text/javascript, */*; q=0.01",
                "content-type":
                  "application/x-www-form-urlencoded; charset=UTF-8",
                "x-requested-with": "XMLHttpRequest",
              },
              body: "action=new&bet=10",
              credentials: "include",
            }
          )
        ).json()
      ).newRightHand.reduce((o, r) => o + r[2], 0);
      for (; n < 17; ) {
        await new Promise((a) => setTimeout(a, 500));
        let r = await (
          await fetch(
            new URL(window.location.href).origin + "/casino/blackjack/",
            {
              method: "POST",
              headers: {
                accept: "application/json, text/javascript, */*; q=0.01",
                "content-type":
                  "application/x-www-form-urlencoded; charset=UTF-8",
                "x-requested-with": "XMLHttpRequest",
              },
              body: "action=more",
              credentials: "include",
            }
          )
        ).json();
        if (!r.card || ((n += r.card[0][2]), n > 21)) break;
      }
      await new Promise((o) => setTimeout(o, 500)),
        await fetch(
          new URL(window.location.href).origin + "/casino/blackjack/",
          {
            method: "POST",
            headers: {
              accept: "application/json, text/javascript, */*; q=0.01",
              "content-type":
                "application/x-www-form-urlencoded; charset=UTF-8",
              "x-requested-with": "XMLHttpRequest",
            },
            body: "action=stop",
            credentials: "include",
          }
        );
    }
    function T({
      text: e,
      onClick: t = () => {},
      title: n,
      className: o,
      disableAfterClick: r = !0,
    }) {
      let a = U(
        `<button type="button" class="${
          o ? o + "-btn" : ""
        } button"><span style="float: none;" class="f"><i class="rl"></i><i class="bl"></i><i class="brc"></i><div class="c">${e}</div></span></button>`
      );
      return (
        (a.setText = function (s) {
          $(a).find(".c").text(s);
        }),
        a.addEventListener("click", async (s) => {
          if (!a.classList.contains("disabled")) {
            a.classList.add("disabled");
            try {
              await t(s);
            } catch (c) {
              console.error(t.toString(), c);
            }
            r || a.classList.remove("disabled");
          }
        }),
        n && (a.title = n),
        a
      );
    }
    function Be({ toggleText: e, className: t, items: n, isOpen: o = !0 }) {
      let r = $(`<div class="dropdown ${t}"></div>`).css({
        display: "flex",
        gap: "8px",
        justifyContent: "center",
        flexWrap: "wrap",
        alignItems: "center",
      });
      o || r.hide(),
        n.forEach((c) => {
          r.append(c);
        });
      let a = T({
          text: e,
          onClick: (c) => {
            let l = c.currentTarget;
            r.toggle("fast"), l.classList.remove("disabled");
          },
        }),
        s = $("<div>")
          .css({
            display: "flex",
            gap: "8px",
            justifyContent: "center",
            flexDirection: "column",
            alignItems: "center",
          })
          .append(a, r);
      return (
        (s.append = (c) => {
          r.append(c);
        }),
        s
      );
    }
    function J({
      label: e,
      action: t,
      className: n,
      min: o = 1,
      max: r = 500,
    }) {
      let a = $(`<div class="${n} btn-input-field"></div>`).css({
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "4px",
          padding: "4px",
        }),
        s = $("<input>", {
          type: "number",
          min: o,
          max: r,
          value: o,
          class: "input-field",
        })
          .css({ width: "60px", textAlign: "center" })
          .on("input", function () {
            let l = parseInt($(this).val(), 10);
            l || $(this).val(o),
              l > r && $(this).val(r),
              l < o && $(this).val(o),
              c.setText(`${e} x${$(this).val()}`);
          }),
        c = T({
          text: `${e} x${o}`,
          className: n,
          onClick: async () => {
            let l = parseInt(s.val(), 10);
            if (isNaN(l) || l < o || l > r) return;
            c.classList.add("disabled");
            let d = Date.now();
            for (let f = 0; f < l; f++) await t();
            let g = Date.now() - d;
            c.classList.remove("disabled"),
              showAlert(
                "\u0413\u043E\u0442\u043E\u0432\u043E",
                `\u041F\u043E\u0432\u0442\u043E\u0440\u0438\u043B \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0435 ${l} \u0440\u0430\u0437 \u0437\u0430 ${k(
                  Math.floor(g / 1e3)
                )}.`
              );
          },
        });
      return a.append(s, $(c)), a;
    }
    var re = [
        160,198, 64, 34, 48, 165, 46, 167, 40, 221,211, 214, 197, 56, 50, 122, 215, 47,
        110, 115, 220, 196, 133, 87, 222, 179, 161,
      ],
      yt = [155, 97, 93, 190, 121, 158],
      Y = [
        192, 158, 190, 223, 121, 93, 97, 135, 155, 182, 178, 195, 219, 59, 216,
        212, 183, 173, 159, 156, 149, 146, 134, 119, 111, 95, 88, 84, 78, 74,
        69, 68, 65, 58, 55, 54, 52, 51, 49, 44, 38, 36, 35,158,233,234,
      ],
      Ne = [141, 19, 85, 174, 175, 176, 166, 177, 61, 187, 188, 33],
      bn = [
        {
          name: "\u{1F699} \u0422\u0430\u0447\u043A\u0438 6 \u0447.",
          rides: [1, 2, 3, 4, 5, 6, 86],
        },
        {
          name: "\u{1F3CE}\uFE0F \u0422\u0430\u0447\u043A\u0438 10-12 \u0447.",
          rides: [
            7, 8, 9, 10, 11, 12, 45, 50, 80, 83, 98, 163, 164, 191, 213, 214,
            222, 110, 197, 92,
          ],
        },
        {
          name: "\u{1F697} \u0412\u0421\u0415 \u0422\u0410\u0427\u041A\u0418! \u{1F4AF}",
          rides: [],
        },
      ];
    async function bt(e = "979786") {
      await He(e),
        fetch(new URL(window.location.href).origin + "/automobile/bringup/", {
          headers: {
            accept: "*/*",
            "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
            "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
            "x-requested-with": "XMLHttpRequest",
          },
          referrer:
            new URL(window.location.href).origin + "/automobile/bringup/",
          referrerPolicy: "strict-origin-when-cross-origin",
          body: `car=${e}&__ajax=1&return_url=%2Farbat%2F`,
          method: "POST",
          mode: "cors",
          credentials: "include",
        });
    }
    async function H(e = "979786") {
      if (
        !(
          new Intl.DateTimeFormat("en-US", {
            weekday: "long",
            timeZone: "Europe/Moscow",
          }).format(new Date()) === "Monday"
        )
      ) {
        showAlert(
          "\u{1F695}",
          "\u041D\u0435 \u043F\u043E\u043D\u0435\u0434\u0435\u043B\u044C\u043D\u0438\u043A."
        );
        return;
      }
      let n = await h("#cooldown", "/arbat/");
      if (n)
        try {
          let a = await n.getAttribute("timer");
          console.log(`[\u{1F695}] Retrying in ${k(a)} minutes.`),
            setTimeout(() => H(e), +a * 1e3);
          return;
        } catch {
          console.log("[\u{1F695}] Cooldown timer not found.");
        }
      await bt(e), await M(3);
      let r = await (await h("#cooldown", "/arbat/")).getAttribute("timer");
      console.log(`[\u{1F695}] \u2705 Done. Retrying in ${k(r)} minutes.`),
        setTimeout(() => H(e), +r * 1e3);
    }
    async function Oe(e = "1095154") {
      await fetch(
        `${new URL(window.location.href).origin}/automobile/buypetrol/${e}/`,
        {
          headers: {
            accept: "*/*",
            "accept-language": "en-GB,en;q=0.9",
            "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
            "sec-ch-ua": '"Chromium";v="131", "Not_A Brand";v="24"',
            "sec-ch-ua-mobile": "?0",
            "sec-ch-ua-platform": '"macOS"',
            "sec-fetch-dest": "empty",
            "sec-fetch-mode": "cors",
            "sec-fetch-site": "same-origin",
            "x-requested-with": "XMLHttpRequest",
          },
          referrer: `${
            new URL(window.location.href).origin
          }/automobile/buypetrol/${e}/`,
          referrerPolicy: "strict-origin-when-cross-origin",
          body: `__ajax=1&return_url=%2Fautomobile%2Fcar%2F${e}`,
          method: "POST",
          mode: "cors",
          credentials: "include",
        }
      );
    }
    async function xn() {
      try {
        let t = (await h("#home-garage > div > div > a", "/home/")).map(
          (n) => n.getAttribute("href").split("/").splice(-2, 1)[0]
        );
        await Promise.all(t.map((n) => Oe(n)));
      } catch {
        console.log("Could not fuel all cars");
      }
    }
    function Ee() {
      return [...document.querySelectorAll("li")]
        .filter((e) => e.getAttribute("id") && !e.querySelector("span.timeout"))
        .map((e) => {
          let t = +e
              .querySelector('.actions input[name="car"]')
              .getAttribute("value"),
            n = +e
              .querySelector('.actions input[name="direction"]')
              .getAttribute("value");
          return { carId: t, rideId: n };
        });
    }
    async function De(e, t) {
      await He(e);
      let o = await (
          await fetch(
            new URL(window.location.href).origin + "/automobile/ride/",
            {
              body: new URLSearchParams({ direction: t, car: e, __ajax: "1" }),
              method: "POST",
              mode: "cors",
              credentials: "include",
            }
          )
        ).text(),
        a = B(o).querySelector("body > .alert");
      (a.style.display = "block"),
        (a.style.position = "static"),
        (a.style.margin = "5px"),
        a.querySelector(".close-cross").remove();
      let s = $("#ride-alerts");
      s.length < 1 && (s = Z("ride-alerts")),
        s.css({
          "align-items": "flex-start",
          overflowY: "scroll",
          maxHeight: "65vh",
          width: "90vw",
        }),
        s.append(a);
    }
    async function xt() {
      let t = Ee().filter(
        (n) => Y.includes(n.rideId) && !yt.includes(n.rideId)
      );
      if (!t || t.length === 0) {
        j({
          title: "\u041E\u0448\u0438\u0431\u043A\u0430!",
          img: "/@/images/loc/auto/trip34.jpg",
          text: "\u041D\u0435 \u043D\u0430\u0448\u043B\u043E\u0441\u044C \u0432\u0432 \u0434\u043B\u044F \u043E\u0442\u043F\u0440\u0430\u0432\u043A\u0438.",
        });
        return;
      }
      j({
        title:
          "\u0412\u0441\u0435 \u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u043E \u0441\u0434\u0435\u043B\u0430\u043B!",
        img: "/@/images/loc/auto/trip22.jpg",
        text: `\u041E\u0442\u043F\u0440\u0430\u0432\u043B\u044F\u044E \u0432\u0432: ${t.length}`,
      });
      for (let n of t) await De(n.carId, n.rideId);
    }
    async function vt(e = []) {
      let n = Ee().filter(
        ({ rideId: o, carId: r }) =>
          !Y.includes(o) &&
          !re.includes(r) &&
          !Ne.includes(r) &&
          (e.length === 0 || e.includes(o))
      );
      if (!n || n.length === 0) {
        j({
          title: "\u041E\u0448\u0438\u0431\u043A\u0430!",
          img: "/@/images/loc/auto/trip34.jpg",
          text: "\u041D\u0435 \u043D\u0430\u0448\u043B\u043E\u0441\u044C \u0442\u0430\u0447\u0435\u043A \u0434\u043B\u044F \u043E\u0442\u043F\u0440\u0430\u0432\u043A\u0438.",
        });
        return;
      }
      j({
        title:
          "\u0412\u0441\u0435 \u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u043E \u0441\u0434\u0435\u043B\u0430\u043B!",
        img: "/@/images/loc/auto/trip22.jpg",
        text: `\u041E\u0442\u043F\u0440\u0430\u0432\u043B\u044F\u044E \u0442\u0430\u0447\u0435\u043A: ${n.length}`,
      });
      for (let o of n) await De(o.carId, o.rideId);
    }
    async function He(e = "979786") {
      let t = await h(".fuel .neft", `/automobile/car/${e}/`);
      try {
        +t.innerText.split(":")[1].split("/")[0] === 0 &&
          (console.log("[Check Car Tank] Car tank is empty!"), await Oe(e));
      } catch {
        console.log("[Check Car Tank] Car tank not found");
      }
    }
    function Ge() {
      let e = T({
          text: "\u{1F6A2} \u2708\uFE0F \u041E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C \u0432\u0432",
          onClick: xt,
        }),
        t = bn.map((s) =>
          T({ text: s.name, onClick: async () => await vt(s.rides) })
        ),
        n = $("#content > div > div.cars-trip-choose.clearfix > div ul li");
      function o(s) {
        let {
            exceptionCars: c,
            planesAndBoats: l,
            rest: d,
            bannedCars: p,
          } = $n(s),
          g = [...c, ...l, ...vn(d.reverse()), ...p],
          f = l.filter((X) => we($(X)) > 0).length,
          y = [...d, ...c].filter((X) => {
            let [ce, b] = [64, 198],
              x = +$(X).attr("data-direction-id");
            return x === ce || x === b ? !1 : we($(X)) > 0;
          }).length,
          v = $(`<div class="income" id="divAutoIncome">
        \u041E\u0442\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u043E \u0432\u0432: <b>${f}</b> \u2708\uFE0F \u{1F6A2}
      </br>
        \u041E\u0442\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u043E \u0442\u0430\u0447\u0435\u043A: <b>${y}</b> \u{1F699}
      </div>`),
          q = $("<div>")
            .css("display", "flex")
            .css("gap", "8px")
            .css("justify-content", "center")
            .append(
              $("<div></div>")
                .css({
                  display: "flex",
                  gap: "8px",
                  "justify-content": "center",
                })
                .append(e)
                .append(t)
            )
            .append(v);
        $("#content > div > div.block-bordered").html(q);
        let C = $("#content > div > div.cars-trip-choose.clearfix > div ul");
        $(g).appendTo(C);
      }
      function r(s) {
        s.each((c, l) => {
          $(l).find("table.title").remove(),
            $(l).find("table.ride-info").remove(),
            $(l).css({ minHeight: "auto", height: "auto" }),
            $(l)
              .find(".picture .timeout")
              .each((d, p) => {
                $(p).css({ height: "auto" }),
                  $(p).contents().not("span.ride-cooldown").remove();
              }),
            $(l).find(".car .timeout").length && $(l).css("opacity", 0.7);
        });
      }
      o(n), r(n);
      let a = $("#content > div > div.cars-trip-choose.clearfix > div ul");
      n.css("box-shadow", "0px 1px 9px 2px rgba(24, 22, 38, 0.5)"),
        a.css({
          display: "grid",
          "grid-template-columns": "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "10px",
        }),
        $(".cars-trip-choose.clearfix").css({
          position: "relative",
          left: "35%",
          transform: "translateX(-50%)",
          width: "80vw",
          margin: "auto",
          "z-index": 9998,
        }),
        $(".cars-trip-accordion").css({
          background: "rgba(255, 255, 255, 0.2)",
          "backdrop-filter": "blur(10px)",
          "-webkit-backdrop-filter": "blur(10px)",
          "border-radius": "10px",
          border: "1px solid rgba(255, 255, 255, 0.3)",
          padding: "20px",
          width: "100%",
          "box-shadow": "0 4px 10px rgba(0, 0, 0, 0.1)",
        });
    }
    function we(e) {
      let t = e.find(".car .car-cooldown").attr("timer");
      return t ? parseInt(t, 10) : -1;
    }
    function vn(e) {
      return (
        Array.isArray(e) || (e = e.toArray()),
        e.sort((t, n) => we($(n)) - we($(t)))
      );
    }
    function $n(e) {
      let t = [],
        n = [],
        o = [],
        r = [];
      return (
        e.each((a, s) => {
          let c = $(s),
            l = +c.attr("data-direction-id");
          re.includes(l)
            ? t.push(s)
            : Y.includes(l)
            ? (c.css("background", "#aad7f8"), n.push(s))
            : Ne.includes(l)
            ? (c.css("background", "#b9060e"), r.push(s))
            : o.push(s);
          function d(p, g) {
            let f = g.indexOf(p);
            return f === -1 ? 1 / 0 : f;
          }
          return (
            t.sort((p, g) => {
              let f = +$(p).attr("data-direction-id"),
                y = +$(g).attr("data-direction-id");
              return d(f, re) - d(y, re);
            }),
            n.sort((p, g) => {
              let f = +$(p).attr("data-direction-id"),
                y = +$(g).attr("data-direction-id");
              return d(f, Y) - d(y, Y);
            }),
            [...t, ...n, ...o]
          );
        }),
        { exceptionCars: t, planesAndBoats: n, rest: o, bannedCars: r }
      );
    }
    async function kn() {
      let e = $("#players .user").toArray();
      for (let t of e) {
        let n = $(t),
          o = n.find('a[href*="/player/"]').attr("href")?.split("/")[2];
        if (!o) continue;
        let r = await h("#pers-player-info .cool-1", `/player/${o}/`);
        if (!r || !r[0]) continue;
        let a = $(r[0]).clone(),
          s = a.find("span.cool-1"),
          c = parseInt(s.text().replace(/\D/g, ""), 10);
        if (isNaN(c)) continue;
        let l = W(c);
        s.attr("title", c), s.text(l), n.append(a);
      }
    }
    async function $t() {
      await kn();
      let e = [];
      $("#players .user").each(function () {
        let n = parseInt($(this).find("span.cool-1").last().attr("title"), 10);
        isNaN(n) || e.push({ element: $(this), coolness: n });
      }),
        e.sort((n, o) => o.coolness - n.coolness);
      let t = $("#players").empty();
      e.forEach((n) => t.append(n.element, "<br>"));
    }
    async function ze() {
      await A(),
        AngryAjax.goToUrl("/alley/"),
        $(document).one("ajaxStop", async () => {
          function e() {
            let n = $(
              '.alley-sovet h3:contains("\u041F\u0440\u043E\u0442\u0438\u0432\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0435")'
            )
              .parent()
              .find("span.f")
              .attr("onclick");
            if (!n) return null;
            let o = n.match(/'([^']+)'(?:\s*\))/);
            return o ? o[1] : null;
          }
          let t = e();
          await fetch(
            new URL(window.location.href).origin + "/sovet/join_metro_fight/",
            {
              headers: {
                accept: "*/*",
                "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
                "content-type":
                  "application/x-www-form-urlencoded; charset=UTF-8",
                "sec-fetch-mode": "cors",
                "sec-fetch-site": "same-origin",
                "x-requested-with": "XMLHttpRequest",
              },
              body: `action=join_metro_fight&metro=2&type=metro&joinkey=${t}&__referrer=%2Falley%2F&return_url=%2Falley%2F`,
              method: "POST",
              mode: "cors",
            }
          ),
            AngryAjax.goToUrl("/sovet/map/"),
            Groups.showCreateGroup("sovet");
        });
    }
    async function Xe() {
      await fetch(
        new URL(window.location.href).origin + "/clan/profile/banzai/",
        {
          headers: {
            accept: "*/*",
            "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
            "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
            "x-requested-with": "XMLHttpRequest",
          },
          referrer:
            new URL(window.location.href).origin + "/clan/profile/banzai/",
          referrerPolicy: "strict-origin-when-cross-origin",
          body: `player=${player.id}&boost%5Bratingaccur%5D=10000&boost%5Bratingdamage%5D=10000&boost%5Bratingcrit%5D=10000&boost%5Bratingdodge%5D=10000&boost%5Bratingresist%5D=10000&boost%5Bratinganticrit%5D=10000&hours=8&__ajax=1&return_url=%2Fclan%2Fprofile%2Fbanzai%2F`,
          method: "POST",
          mode: "cors",
          credentials: "include",
        }
      ),
        AngryAjax.goToUrl("/clan/profile/banzai/");
    }
    async function Tn() {
      showAlert(
        "\u{1F454} \u0420\u0435\u0436\u0438\u043C \u043F\u0440\u043E\u0442\u0438\u0432\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u044F \u0432\u043A\u043B\u044E\u0447\u0435\u043D!",
        "\u0417\u0430\u043F\u0438\u0441\u044B\u0432\u0430\u044E\u0441\u044C \u0432 \u043F\u0440\u043E\u0442 \u043A\u0430\u0436\u0434\u044B\u0435 30 \u043C\u0438\u043D\u0443\u0442, 5 \u043C\u0438\u043D\u0443\u0442 \u0434\u043E \u0431\u043E\u044F."
      );
    }
    async function _n(e) {
      await fetch(new URL(window.location.href).origin + "/fight/", {
        headers: {
          accept: "*/*",
          "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
          "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
          "sec-ch-ua": '"Chromium";v="131", "Not_A Brand";v="24"',
          "sec-ch-ua-mobile": "?0",
          "sec-ch-ua-platform": '"macOS"',
          "sec-fetch-dest": "empty",
          "sec-fetch-mode": "cors",
          "sec-fetch-site": "same-origin",
          "x-requested-with": "XMLHttpRequest",
        },
        referrer: `${new URL(window.location.href).origin}/fight/${e}/`,
        referrerPolicy: "strict-origin-when-cross-origin",
        body: `action=attack&json=1&__referrer=%2Ffight%2F${e}%2F&return_url=%2Ffight%2F${e}%2F`,
        method: "POST",
        mode: "cors",
        credentials: "include",
      });
    }
    var be = {
        gloryLossCoefficient: 0.02,
        targets: [
          "\u041C\u043E\u0421\u043A\u0412\u0438\u0427\u043A\u0410",
          "\u041A\u043E\u0434\u0438 \u0411\u0430\u043A\u0441\u0442\u0435\u0440",
          "error 404",
          "KREATOR_007",
          "_\u0422\u0430\u0442\u0430\u0440\u0438\u043D_",
          "\u0420\u0435\u0430\u043A\u0442\u0438\u0432\u043D\u044B\u0439",
          "Kitsune",
          "\u0424\u0435\u0434\u043E\u0440 \u041C\u0430\u0440\u043C\u0435\u043B\u0430\u0434\u043E\u0432\u0438\u0447",
          "\u0427\u0443\u0434\u043E \u042E\u0434\u043E",
          "Sid_Ss",
          "\u041A\u0432\u0430\u0437\u0438\u043C\u043E\u0434\u044B\u0447",
          "\u0447\u0435\u0448\u0438\u043D\u043E\u0433\u0430",
        ],
      },

      G = {

        x2NPC: 358,
        roar: -310,
        topot: -311,
        krovotok: -313,
        secondSelf: 363,
        vampirism: 540,
        invincible: 541,
        mass: 543,
        velikiy: 435,
      };

    async function kt() {
      AngryAjax.getCurrentUrl() !== "/travel2/" &&
        (console.log("[PVP] Not on Travel2 page. Navigating there..."),
        AngryAjax.goToUrl("/travel2/"));
      let e = Ct(),
        t = Ln();
      if (e == t) {
        showAlert(
          "\u0412\u044B \u0443\u0436\u0435 \u043D\u0430 \u043F\u043E\u0441\u043B\u0435\u0434\u043D\u0435\u043C \u0443\u0440\u043E\u0432\u043D\u0435!",
          "\u041F\u0435\u0440\u0435\u0439\u0434\u0438\u0442\u0435 \u0432 \u0434\u0440\u0443\u0433\u0443\u044E \u0441\u0442\u0440\u0430\u043D\u0443 \u0447\u0442\u043E\u0431\u044B \u043D\u0430\u0447\u0430\u0442\u044C \u0441\u043F\u0438\u0434\u0440\u0430\u043D. <br>"
        );
        return;
      }
      console.log("[PVP] Speedrun started."),
        Rt(),
        await Lt(),
        $(document).one("ajaxStop", () => setTimeout(P, 1e3)),
        $(document).one("endOfTurn", () => setTimeout(kt, 3e3));
    }
    async function Sn() {
      !AngryAjax.getCurrentUrl() !== "/travel2/" &&
        AngryAjax.goToUrl("/travel2/"),
        await Ve();
    }
    async function Tt() {
      $(document).one("ajaxStop", P), Worldtour2.startFight(), await At(2);
    }




      async function P(e = !1) {
    if (AngryAjax.getCurrentUrl().includes("fight")) {
        if (!$(".block-rounded").children().first().hasClass("current")) {
            showAlert("\u041e\u0448\u0438\u0431\u043a\u0430", "\u041f\u0435\u0440\u0435\u0439\u0434\u0438\u0442\u0435 \u043d\u0430 \u043f\u043e\u0441\u043b\u0435\u0434\u043d\u0438\u0439 \u0445\u043e\u0434!");
            return;
        }
        if ($("#fightGroupForm > table > tbody > tr > td.log > ul > li:nth-child(1) > div.result").length > 0) {
            showAlert("\u041e\u0448\u0438\u0431\u043a\u0430", "\u0411\u043e\u0439 \u0443\u0436\u0435 \u0437\u0430\u043a\u043e\u043d\u0447\u0435\u043d.");
            return;
        }

        console.log("[PVP] Handle group fight.");
if(AUTO.helmet)
{
    let count =
    Number(
        localStorage.getItem("mw-helmet-count")
    ) || 1;


    for(let i=0;i<count;i++)
    {
        await throwHelmet();
    }
}


if(AUTO.fury)
{
    await z(G.x2NPC);
}
if(AUTO.fury)
{
    await z(G.x2NPC);
}



if(AUTO.duck)
{
    await throwDuck();
    await throwDuck();
    await throwDuck();
}
        await z(G.roar),
        await z(G.roar),
        // await z(G.secondSelf),
        // await z(G.krovotok),
        // await z(G.vampirism),
        // await z(G.topot),
        // await z(G.mass),
        // await z(G.invincible),
        await An(10),
        console.log("[PVP] Group fight handler finished execution."),
        $(document).one("ajaxStop", () => {
            console.log("Finished fight"),
            e &&
            $(document).one(
                "ajaxStop",
                // setTimeout(() => Worldtour2.startFight(), 1e3)
            );
        });
    }
}


    async function An(e = 10) {
      if (AngryAjax.getCurrentUrl().includes("fight"))
        for (let t = 0; t < e; t++) {
          let n = document.querySelector("#fight-actions > div.waiting");
          if ((console.log(n), n)) {
            jn();
            return;
          }
          console.log("Making turn..."),
            groupFightMakeStep(),
            AngryAjax.reload(),
            await At(0.5);
        }
    }
    function jn() {
      let e =
        document
          .querySelector("#fightGroupForm > h3 > div.group1")
          .innerText.split(" ")[1]
          .slice(1, -1)
          .split("/")[0] === "0";
      return (lostLastFight = e), e;
    }
    async function Ve() {
      if (!be.targets || be.targets.length === 0) {
        showAlert(
          "\u041E\u0448\u0438\u0431\u043A\u0430!",
          "\u0423\u043A\u0430\u0436\u0438\u0442\u0435 \u0441\u043F\u0438\u0441\u043E\u043A \u0446\u0435\u043B\u0435\u0439 \u0434\u043B\u044F \u043F\u043E\u0438\u0441\u043A\u0430 \u0441\u0438\u043B\u044C\u043D\u044B\u0445."
        );
        return;
      }
      let { name: e, maxPoints: t, victoryPoints: n } = _t();
      try {
        for (let o = 0; o <= 10; o++) {
          if (!e) throw new Error("Nickname not found");
          if (
            (console.log("[\u{1F4C1}pvp.js:175] ", e, t, n),
            be.targets.includes(e))
          ) {
            showConfirm(
              `<b>${e}</b> <br> \u0417\u0430 \u043F\u043E\u0431\u0435\u0434\u0443 \u0432\u044B \u043F\u043E\u043B\u0443\u0447\u0438\u0442\u0435 <b>${n}</b> / <b>${t}</b> \u043E\u0447\u043A\u043E\u0432! (${
                t - n
              })`,
              [
                {
                  title: "\u041D\u0430\u043F\u0430\u0441\u0442\u044C!",
                  callback: Tt,
                },
                {
                  title: "\u041E\u0442\u043C\u0435\u043D\u0430",
                  callback: function (a) {
                    closeAlert(a);
                  },
                },
              ],
              {
                __title:
                  "\u041F\u0440\u043E\u0442\u0438\u0432\u043D\u0438\u043A \u043D\u0430\u0439\u0434\u0435\u043D!",
              }
            );
            return;
          }
          showAlert(
            "\u041F\u043E\u0438\u0441\u043A \u0434\u043E\u0441\u0442\u043E\u0439\u043D\u043E\u0433\u043E \u043F\u0440\u043E\u0442\u0438\u0432\u043D\u0438\u043A\u0430",
            `\u041F\u043E\u043F\u044B\u0442\u043A\u0430 ${
              o + 1
            }: <b>${e}</b>.<br>\u0418\u0449\u0435\u043C \u0434\u0430\u043B\u044C\u0448\u0435...`
          );
          let r = await St(o === 0);
          (e = r.name), (t = r.maxPoints), (n = r.victoryPoints);
        }
        showConfirm(
          "\u041D\u0438\u043A\u043E\u0433\u043E \u0438\u0437 \u0441\u043F\u0438\u0441\u043A\u0430 \u043D\u0435 \u043D\u0430\u0448\u0435\u043B. \u0414\u0430\u043B\u044C\u043D\u0435\u0439\u0448\u0438\u0435 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044F?",
          [
            {
              title:
                "\u041F\u0440\u043E\u0434\u043E\u043B\u0436\u0438\u0442\u044C \u043F\u043E\u0438\u0441\u043A!",
              callback: Ve,
            },
            {
              title: "\u041E\u0442\u043C\u0435\u043D\u0430",
              callback: function (o) {
                closeAlert(o);
              },
            },
          ],
          {
            __title:
              "\u0411\u0435\u0437 \u0443\u0441\u043F\u0435\u0445\u0430... :(",
          }
        );
      } catch (o) {
        console.log(
          `Could not search for opponent:
`,
          o
        );
      }
    }
    async function Cn() {
      AngryAjax.getCurrentUrl() !== "/travel2/" &&
        AngryAjax.goToUrl("/travel2/");
      try {
        let e = document.querySelector(
            "#content > div.worldtour-stats > div > p:nth-child(3) > span:nth-child(4)"
          ).innerText,
          t = _t(),
          n = e * be.gloryLossCoefficient;
        for (let o = 0; o <= 10; o++) {
          if (
            (console.log("[\u{1F4C1}pvp.js:251] opponent:", t),
            e - t.victoryPoints < n)
          ) {
            showConfirm(
              `<b>${
                t.name
              }</b> <br> \u0417\u0430 \u043F\u043E\u0431\u0435\u0434\u0443 \u0432\u044B \u043F\u043E\u043B\u0443\u0447\u0438\u0442\u0435 <b>${
                t.victoryPoints
              }</b> / <b>${e}</b> \u043E\u0447\u043A\u043E\u0432! (${
                e - t.victoryPoints
              })`,
              [
                {
                  title: "\u041D\u0430\u043F\u0430\u0441\u0442\u044C!",
                  callback: Tt,
                },
                {
                  title: "\u041E\u0442\u043C\u0435\u043D\u0430",
                  callback: function (a) {
                    closeAlert(a);
                  },
                },
              ],
              {
                __title:
                  "\u041F\u0440\u043E\u0442\u0438\u0432\u043D\u0438\u043A \u043D\u0430\u0439\u0434\u0435\u043D!",
              }
            );
            return;
          }
          showAlert(
            "\u041F\u043E\u0438\u0441\u043A \u043F\u0440\u043E\u0442\u0438\u0432\u043D\u0438\u043A\u0430 \u0441 \u043C\u0430\u043A\u0441\u0438\u043C\u0443\u043C \u0441\u043B\u0430\u0432\u043E\u0439",
            `\u041F\u043E\u043F\u044B\u0442\u043A\u0430 ${o + 1}: <b>${
              t.name
            }</b> (<b>${
              t.victoryPoints
            }</b>).<br>\u0418\u0449\u0435\u043C \u0434\u0430\u043B\u044C\u0448\u0435 \u0432 \u0434\u0438\u0430\u043F\u0430\u0437\u043E\u043D\u0435 (<span class="dpoints"><i></i> ${Math.floor(
              e - n
            )} ... ${e}</span>)`
          ),
            (t = await St(o === 0));
        }
        showConfirm(
          "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043D\u0430\u0439\u0442\u0438 \u043F\u0440\u043E\u0442\u0438\u0432\u043D\u0438\u043A\u0430 \u0441 \u043C\u0430\u043A\u0441\u0438\u043C\u0443\u043C \u0441\u043B\u0430\u0432\u044B. \u0414\u0430\u043B\u044C\u043D\u0435\u0439\u0448\u0438\u0435 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044F?",
          [
            {
              title:
                "\u041F\u0440\u043E\u0434\u043E\u043B\u0436\u0438\u0442\u044C \u043F\u043E\u0438\u0441\u043A!",
              callback: Ve,
            },
            {
              title: "\u041E\u0442\u043C\u0435\u043D\u0430",
              callback: function (o) {
                closeAlert(o);
              },
            },
          ],
          {
            __title:
              "\u0411\u0435\u0437 \u0443\u0441\u043F\u0435\u0445\u0430... :(",
          }
        );
      } catch (e) {
        console.log(
          `Could not search for opponent:
`,
          e
        );
      }
    }
    function _t() {
      try {
        let e = document.querySelector(".worldtour__enemy-nickname").innerText,
          t = jt(document);
        return { name: e, ...t };
      } catch {
        showAlert("Could not get opponent name.");
        return;
      }
    }
    async function St(e = !1) {
      if (pvpTickets.boss < 50)
        throw (
          (showAlert(
            "\u0411\u0438\u043B\u0435\u0442\u044B \u0437\u0430\u043A\u0430\u043D\u0447\u0438\u0432\u0430\u044E\u0442\u0441\u044F!",
            `\u0423 \u0432\u0430\u0441 \u043E\u0441\u0442\u0430\u043B\u043E\u0441\u044C <span class="shuffle2">${pvpTickets.boss}<i></i></span> \u0431\u0438\u043B\u0435\u0442\u043E\u0432 \u0434\u043B\u044F \u041F\u043E\u0438\u0441\u043A\u0430 \u0422\u043E\u043F 20. <br> \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u043F\u043E\u0437\u0436\u0435, \u0438\u043B\u0438 \u0441\u043D\u0438\u043C\u0438\u0442\u0435 \u043E\u0433\u0440\u0430\u043D\u0438\u0447\u0435\u043D\u0438\u0435.`
          ),
          new Error("Not enough boss tickets!"))
        );
      if (pvpTickets.normal < 100)
        throw (
          (showAlert(
            "\u0411\u0438\u043B\u0435\u0442\u044B \u0437\u0430\u043A\u0430\u043D\u0447\u0438\u0432\u0430\u044E\u0442\u0441\u044F!",
            `\u0423 \u0432\u0430\u0441 \u043E\u0441\u0442\u0430\u043B\u043E\u0441\u044C <span class="shuffle">${pvpTickets.boss}<i></i></span> \u0431\u0438\u043B\u0435\u0442\u043E\u0432 \u0434\u043B\u044F \u0441\u043C\u0435\u043D\u044B \u043F\u0440\u043E\u0442\u0438\u0432\u043D\u0438\u043A\u0430. <br> \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u043F\u043E\u0437\u0436\u0435, \u0438\u043B\u0438 \u0441\u043D\u0438\u043C\u0438\u0442\u0435 \u043E\u0433\u0440\u0430\u043D\u0438\u0447\u0435\u043D\u0438\u0435.`
          ),
          new Error("Not enough normal tickets!"))
        );
      try {
        let n = await (
            await fetch(new URL(window.location.href).origin + "/travel2/", {
              headers: {
                accept:
                  "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
                "accept-language": "en-US,en;q=0.9,ru;q=0.8",
                "cache-control": "max-age=0",
                "content-type": "application/x-www-form-urlencoded",
                "upgrade-insecure-requests": "1",
              },
              referrer: new URL(window.location.href).origin + "/travel2/",
              referrerPolicy: "strict-origin-when-cross-origin",
              body: `action=roll${
                e ? "2" : ""
              }&ajax=1&__referrer=%2Ftravel2%2F&return_url=%2Ftravel2%2F`,
              method: "POST",
              mode: "cors",
              credentials: "include",
            })
          ).text(),
          o = Ut(n),
          r = o.querySelector(".worldtour__enemy-nickname").innerText,
          a = jt(o);
        return e ? pvpTickets.boss-- : pvpTickets.normal--, { name: r, ...a };
      } catch {
        return console.log("Could not reroll PvP."), !1;
      }
    }
    async function z(e) {
      await fetch(new URL(window.location.href).origin + "/fight/", {
        headers: {
          "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
        },
        body: `action=useabl&json=1&target=${e}`,
        method: "POST",
        credentials: "include",
      });
    }
    async function At(e = 1) {
      return new Promise((t) => setTimeout(t, e * 1e3));
    }
    function jt(e = window.document) {
      try {
        let t = +e
            .querySelector(
              "#content > div.worldtour-stats > div > p:nth-child(3) > span:nth-child(4)"
            )
            .innerText.split(" ")[0],
          n = +e
            .querySelector(
              "#content > div.worldtour-stats > div > p:nth-child(3) > span:nth-child(1)"
            )
            .innerText.split(" ")[0];
        return { maxPoints: t, victoryPoints: n };
      } catch {
        console.log("[\u{1F30E}]Could not get PvP points rewards.");
      }
    }
    function Ct() {
      try {
        return +document
          .querySelector("#content > div.worldtour-stats > div > h3")
          .innerText.match(/\d+/)[0];
      } catch {
        console.log("Could not get current country index.");
      }
    }
    function Ln() {
      try {
        return [...document.querySelector("#travel-2-country")]
          .pop()
          .innerText.split(".")[0];
      } catch (e) {
        console.log("Could not get max level. Error:", e);
      }
    }
    async function Lt() {
      console.log("[PVP] START FIGHT..."),
        await fetch(new URL(window.location.href).origin + "/travel2/", {
          headers: {
            accept: "*/*",
            "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
            "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
            "sec-fetch-dest": "empty",
            "sec-fetch-mode": "cors",
            "sec-fetch-site": "same-origin",
            "x-requested-with": "XMLHttpRequest",
          },
          referrer: new URL(window.location.href).origin + "/travel2/",
          referrerPolicy: "strict-origin-when-cross-origin",
          body: "action=fight&ajax=1&__referrer=%2Ftravel2%2F&return_url=%2Ftravel2%2F",
          method: "POST",
          mode: "cors",
          credentials: "include",
        }),
        AngryAjax.reload();
    }
    function Ut(e) {
      let t = new DOMParser(),
        n = e.replace(/\\&quot;/g, '"').replace(/\\"/g, '"');
      return t.parseFromString(n, "text/html");
    }
    function ye(e) {
      let t = document.createElement("div");
      return (t.innerHTML = e.trim()), t.firstChild;
    }
    async function Ft() {
      AngryAjax.getCurrentUrl() !== "/travel2/" &&
        (console.log("[PVP] Not on Travel2 page. Navigating there..."),
        AngryAjax.goToUrl("/travel2/"));
      let e = Ct();
      console.log(`[PVP] \u2B50\uFE0F Farming stars in ${e}.`),
        Rt(),
        await Lt(),
        $(document).one("ajaxStop", () => setTimeout(P, 1e3)),
        $(document).one("endOfTurn", () => setTimeout(Ft, 1e3));
    }
    function Rt() {
      $.post("/player/checkhp/", { action: "restorehp" }, function (e) {});
    }
    async function Un(e = !1) {
      let n = await (
          await fetch(new URL(window.location.href).origin + "/travel2/", {
            headers: {
              accept:
                "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
              "accept-language": "en-US,en;q=0.9,ru;q=0.8",
              "cache-control": "max-age=0",
              "content-type": "application/x-www-form-urlencoded",
              "upgrade-insecure-requests": "1",
            },
            referrer: new URL(window.location.href).origin + "/travel2/",
            referrerPolicy: "strict-origin-when-cross-origin",
            body: `action=roll${
              e ? "2" : ""
            }&ajax=1&__referrer=%2Ftravel2%2F&return_url=%2Ftravel2%2F`,
            method: "POST",
            mode: "cors",
            credentials: "include",
          })
        ).text(),
        o = Ut(n),
        r = $(o).find(".worldtour-stats"),
        a = $(o).find(".worldtour__team.worldtour__team--right"),
        s = $(o).find(".worldtour__footer-reward");
      s.length && $(".worldtour__footer-reward").first().replaceWith(s),
        $(".worldtour-stats").replaceWith(r),
        $(".worldtour__team.worldtour__team--right").replaceWith(a),
        qt();
    }
    function Pt() {
      if ($("#pvp-totals").length) return;
      let e = { current: 0, max: 0 };
      $("#travel-2-country option").each(function () {
        let n = $(this)
          .text()
          .match(/(\d+)\/(\d+)/);
        n && ((e.current += Number(n[1])), (e.max += Number(n[2])));
      });
      let t = $(
        `<span id="pvp-totals" style="font-size:140%" class="dpoints">${e.current} / ${e.max}<i></i></span>`
      );
      $(".worldtour-stats__content").append(t),
        $("span.dpoints").css({ "text-shadow": "1px 1px 1px #00000073" });
    }
    function Fn() {
      $(document).one("ajaxStop", P), Worldtour2.startFight();
    }
    function Rn() {
      $(document).one("ajaxStop", () => P(!0)), Worldtour2.startFight();
    }
    function qt() {
      $(
        "#content > div.worldtour.worldtour--2.worldtour--atlantida > div.worldtour__footer > div.worldtour__footer-actions-2 button"
      ).each((e, t) => {
        $(t)
          .off("click")
          .removeAttr("onclick")
          .on("click", async () => {
            await Un(e === 1), Pt();
          });
      }),
        $(".worldtour__button-border-blue .worldtour__button-small").on(
          "click",
          It
        );
    }
    function It() {
      let e = $(".worldtour-helpers-inner");
      e.html(e.children().slice(0, 10)),
        e.css({
          width: "auto",
          "margin-left": "0%",
          display: "flex",
          "flex-direction": "column",
          height: "100%",
        }),
        $(".worldtour__pagination").remove();
    }
    function Mt() {
      if ($("#skip-fight-btn").length) return;
      if (
        (qt(),
        It(),
        Pt(),
        $(".worldtour-rating-place").css({ position: "absolute" }),
        document.querySelector(".auto-pvp"))
      ) {
        console.log("[PVP] Panel already initialized.");
        return;
      }
      ye(
        '<div class="button auto-pvp" id="travel-classic-button" class="auto-pvp"><a class="f"><i class="rl"></i><i class="bl"></i><i class="brc"></i><div class="c"><span class="cool-1"><i></i>\u041F\u043E\u0438\u0441\u043A \u0421\u0438\u043B\u044C\u043D\u044B\u0445</span></div></a></div>'
      ).addEventListener("click", Sn),
        ye(
          '<div class="button" id="travel-classic-button"><a class="f""><i class="rl"></i><i class="bl"></i><i class="brc"></i><div class="c"><span class="star"><i></i> \u0424\u0430\u0440\u043C\u0438\u0442\u044C \u0417\u0432\u0435\u0437\u0434\u044B </span></div></a></div>'
        ).addEventListener("click", Ft),
        ye(
          '<div class="button" id="travel-classic-button"><a class="f"><i class="rl"></i><i class="bl"></i><i class="brc"></i><div class="c"><span>\u{1F3CE}\uFE0F \u0421\u043F\u0438\u0434\u0440\u0430\u043D</span></div></a></div>'
        ).addEventListener("click", kt),
        ye(
          '<div class="button" id="travel-classic-button"><a class="f"><i class="rl"></i><i class="bl"></i><i class="brc"></i><div class="c"><span class="dpoints"><i></i> \u041C\u0430\u043A\u0441\u0438\u043C\u0443\u043C \u0421\u043B\u0430\u0432\u044B</span></div></a></div>'
        ).addEventListener("click", async () => await Cn());
      let r = $(
          '<div class="button auto-pvp" id="skip-fight-btn" class="auto-pvp"><a class="f" ><i class="rl"></i><i class="bl"></i><i class="brc"></i><div class="c"><span>\u23E9 \u0421\u043A\u0438\u043F \u0431\u043E\u044F</span></div></a></div>'
        ),
        a = $(
          '<div class="disabled button auto-pvp" id="skip-fight-btn" class="auto-pvp"><a class="f"><i class="rl"></i><i class="bl"></i><i class="brc"></i><div class="c"><span>\u221E \u0411\u0435\u0441\u043A\u043E\u043D\u0435\u0447\u043D\u044B\u0439 \u0431\u043E\u0439</span></div></a></div>'
        );
      r.on("click", Fn),
        a.on("click", Rn),
        $("#travel-classic-button").after(a),
        $("#travel-pvp-button").after(r);
    }
    function Pn(e) {
      let t = e.split("/"),
        n = t.at(-2),
        o = t.at(-1).split(".")[0];
      return [n, o];
    }
    function qn() {
      try {
        return $(".object-thumbs .object-thumb")
          .has(".action.disabled")
          .find("img")
          .attr("src");
      } catch (e) {
        console.log(
          `Could not find active tattoo.
`,
          e
        );
      }
    }
    async function ae(e = 10) {
      let t = qn();
      for (let n = 0; n < e; n++) t && (await In(t));
      $(document).one("ajaxStop", () => Bn()),
        AngryAjax.goToUrl(AngryAjax.getCurrentUrl());
    }
    async function In(e) {
      let [t, n] = Pn(e);
      await fetch(new URL(window.location.href).origin + "/tattoo/", {
        headers: {
          accept: "*/*",
          "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
          "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
          "sec-fetch-dest": "empty",
          "sec-fetch-mode": "cors",
          "sec-fetch-site": "same-origin",
          "x-requested-with": "XMLHttpRequest",
        },
        referrer: new URL(window.location.href).origin + "/tattoo/",
        referrerPolicy: "strict-origin-when-cross-origin",
        body: `action=tattoo_mf&honey=0&style=${t}&id=${n}&ajax=1&__referrer=%2Ftattoo%2F&return_url=%2Ftattoo%2F`,
        method: "POST",
        mode: "cors",
        credentials: "include",
      });
    }
    var Mn = T({
      text: "\u262F\uFE0F x10",
      onClick: async () => {
        await ae(10), Mn.classList.remove("disabled");
      },
      title:
        "10 \u043C\u043E\u0434\u0438\u0444\u0438\u043A\u0430\u0446\u0438\u0439 \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u0445 \u0442\u0430\u0442\u0443\u0438\u0440\u043E\u043A",
    });
    function Bn() {
      let e = $("#tattoo-alerts");
      e.length || (e = Z("tattoo-alerts")),
        $(".alert").each((t, n) => {
          e.has(n).length ||
            ($(n).css("position", "static").css("display", "inline-block"),
            $(n)
              .find("#alert-text")
              .text()
              .includes(
                "\u0443\u0441\u043F\u0435\u0448\u043D\u043E \u0443\u043B\u0443\u0447\u0448\u0438\u043B\u0438"
              ) &&
              ($(n).find("#alert-title").css("background", "green"),
              $(n).find(".close-cross").remove(),
              e.append(n)));
        });
    }
    async function Nn(e) {
      let t = new DOMParser(),
        n = e.replace(/\\&quot;/g, '"').replace(/\\"/g, '"');
      return t.parseFromString(n, "text/html");
    }
    async function On(e, t) {
      let o = await (await fetch(t)).text(),
        a = (await Nn(o)).querySelectorAll(e);
      if (a.length !== 0) return a.length === 1 ? a[0] : Array.from(a);
    }
    async function En() {
      try {
        let [e, t] = await On(".zodiak-snake-participiants", "/zodiac/");
        return +e.innerText.trim().slice(-1);
      } catch {
        console.log(
          "\u2649\uFE0F \u041D\u0435 \u043D\u0430\u0448\u0435\u043B \u0431\u0438\u043B\u0435\u0442\u043E\u0432 \u0437\u043E\u0434\u0438\u0430\u043A\u0430."
        );
        return;
      }
    }
    async function Dn(e = 1) {
      await fetch(new URL(window.location.href).origin + "/zodiac/", {
        headers: {
          accept: "*/*",
          "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
          "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
          "sec-fetch-site": "same-origin",
          "x-requested-with": "XMLHttpRequest",
        },
        referrer: new URL(window.location.href).origin + "/zodiac/",
        referrerPolicy: "strict-origin-when-cross-origin",
        body: `action=buy_ticket&value=${e}&__referrer=%2Fzodiac%2F&return_url=%2Fzodiac%2F`,
        method: "POST",
        mode: "cors",
        credentials: "include",
      });
    }
    async function Q(
      { count: e, intervalMin: t } = { count: 1, intervalMin: 60 }
    ) {
      let n = await En();
      if (n === void 0)
        return showAlert(
          "\u041E\u0448\u0438\u0431\u043A\u0430",
          "\u041D\u0435\u0442\u0443 \u0437\u043E\u0434\u0438\u0430\u043A\u0430."
        );
      n < 1
        ? (showAlert(
            "\u0417\u043E\u0434\u0438\u0430\u043A \u2649\uFE0F",
            `\u041D\u0435 \u043D\u0430\u0448\u0435\u043B \u0431\u0438\u043B\u0435\u0442\u043E\u0432. \u041F\u043E\u043A\u0443\u043F\u0430\u044E ${e} \u0448\u0442.`
          ),
          await Dn(1))
        : showAlert(
            "\u0417\u043E\u0434\u0438\u0430\u043A \u2649\uFE0F",
            `\u041D\u0430\u0448\u0435\u043B ${n} \u0431\u0438\u043B\u0435\u0442 \u0437\u043E\u0434\u0438\u0430\u043A\u0430. \u0421\u043A\u0438\u043F...`
          ),
        showAlert(
          "\u0417\u043E\u0434\u0438\u0430\u043A \u2649\uFE0F",
          `\u041F\u0440\u043E\u0431\u0443\u044E \u0437\u0430\u043D\u043E\u0432\u043E \u0447\u0435\u0440\u0435\u0437 ${t} \u043C\u0438\u043D\u0443\u0442(\u044B).`
        ),
        setTimeout(
          async () => await Q({ count: e, intervalMin: t }),
          t * 60 * 1e3
        );
    }
    function Bt() {
      let e = zn(),
        t = $(".log > ul.fight-log .text"),
        n = $("#logs-me");
      n.length ||
        (n = $("<div id='logs-me'></div>")
          .css("display", "flex")
          .css("flexDirection", "column")),
        $(".list-users--left, .list-users--right").each(function () {
          Hn($(this));
        });
      let o = [
        {
          text: "\u0412\u043E\u0440\u043E\u043D\u043A\u0430",
          icon: "/@/images/obj/../ico/ability/tugboat.png",
        },
        {
          text: "\u043F\u0443\u0441\u043A\u0430\u0435\u0442 \u043D\u0430 \u043A\u043E\u0442\u043E\u0448\u0430\u0432\u0435\u0440\u043C\u0443 \u0441\u0435\u0440\u0434\u0438\u0442\u043E\u0433\u043E \u043A\u043E\u0442\u0438\u043A\u0430",
          icon: "/@/images/obj/../ico/ability/burrito_abil.png",
        },
        {
          text: "\u0414\u044B\u043C\u043E\u0432\u0443\u044E \u0437\u0430\u0432\u0435\u0441\u0443",
          icon: "/@/images/ico/ability/kuzn_abil.png",
        },
        {
          text: "\u041A\u043E\u043C\u043F\u044C\u044E\u0442\u0435\u0440\u043D\u044B\u0439 \u0412\u0438\u0440\u0443\u0441",
          icon: "/@/images/loc/hacker/abil_1.png",
        },
        {
          text: "\u0411\u0440\u0430\u0442 \u041C\u0438\u0445\u0430\u043B\u044B\u0447\u0430",
          condition: (l) => l.hasClass("rupor"),
          action: (l) => l.remove(),
        },
        {
          text: "\u043D\u0438\u043A\u0442\u043E \u043D\u0435 \u043F\u043E\u0441\u0442\u0440\u0430\u0434\u0430\u043B",
          action: (l) => l.remove(),
        },
        {
          text: "\u0431\u0430\u0442\u0430\u0440\u0435\u0439\u043A\u0438 \u0422\u0435\u0441\u043B\u044B",
          icon: "/@/images/ico/ability/tesla_expl.png",
        },
        {
          text: "\u0441 \u043F\u043E\u043C\u043E\u0449\u044C\u044E \u0440\u0435\u043B\u0438\u043A\u0442\u0430 \u0441\u043D\u0438\u0436\u0430\u0435\u0442 \u043A\u0440\u0443\u0442\u043E\u0441\u0442\u044C",
          icon: "/@/images/obj/relict/rock77_128.png",
        },
        {
          text: "\u043F\u043E\u0434\u0436\u0438\u0433\u0430\u0435\u0442 \u0442\u0440\u043E\u043D",
          icon: "/@/images/obj/relict/rock38_128.png",
        },
        {
          text: "\u0420\u0435\u043B\u0438\u043A\u0442 \u0434\u0435\u043B\u0430\u044E\u0442 \u0432\u0435\u043B\u0438\u043A\u0438\u043C",
          icon: "/@/images/obj/relict/rock47_128.png",
        },
        {
          text: "\u0443\u0432\u043E\u0437\u0438\u0442 \u0443 \u0438\u0433\u0440\u043E\u043A\u0430",
          icon: "/@/images/obj/cars/129-big.png",
        },
        {
          text: "\u043A\u043E\u043C\u0430\u043D\u0434\u0443\u0435\u0442 \u041E\u041C\u041E\u041D\u0443 \u0440\u0430\u0437\u0433\u043E\u043D\u044F\u0442\u044C \u043D\u0435\u0441\u043E\u0433\u043B\u0430\u0441\u043D\u044B\u0445",
          icon: "/@/images/obj/confr_ability/fight_ability6.png",
        },
        {
          text: "\u043F\u0440\u0435\u0432\u0440\u0430\u0449\u0430\u0435\u0442 \u0432 \u043A\u0443\u043A\u043B\u0443",
          icon: "/@/images/loc/squid2025/abils/6.png",
        },
        {
          text: "\u043F\u0440\u0438\u0437\u044B\u0432\u0430\u0435\u0442 \u0411\u043E\u0435\u0432\u043E\u0433\u043E \u043C\u0438\u0433\u0440\u0430\u043D\u0442\u0430, \u0440\u0430\u0437\u043C\u0430\u0445\u0438\u0432\u0430\u044F \u0422\u0440\u0443\u0434\u043E\u0432\u043E\u0439 \u043A\u043D\u0438\u0436\u043A\u043E\u0439",
          icon: "/@/images/obj/fight_item/migrant.png",
        },
        {
          text: "\u0435\u0441\u0442 \u043A\u0438\u0442\u0430\u0439\u0441\u043A\u0438 \u043F\u0435\u0447\u0435\u043D\u044C\u043A\u0438 \u0438 \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u0430\u0432\u043B\u0438\u0432\u0430\u0435\u0442 \u0441\u0435\u0431\u0435",
          icon: "/@/images/loc/squid2025/abils/5.png",
        },
        {
          text: "\u0438\u0433\u0440\u0430\u0435\u0442 \u0432 \u041A\u0430\u043C\u0435\u0448\u043A\u0438",
          icon: "/@/images/loc/squid2025/abils/2.png",
        },
        {
          text: "\u0434\u0451\u0440\u0433\u0430\u0435\u0442 \u0437\u0430 \u0441\u0442\u0440\u0443\u043D\u044B!",
          icon: "/@/images/ico/ability/balalajka.png",
        },
        {
          text: "\u0434\u0435\u043B\u0430\u0435\u0442 \u043A\u0443\u0441\u044C \u043F\u0438\u0442\u043E\u043C\u0446\u0443",
          icon: "/@/images/ico/ability/wolfie_2.png",
        },
        {
          text: "\u044F\u0440\u043E\u0441\u0442\u043D\u043E \u043F\u0440\u0438\u0437\u044B\u0432\u0430\u0435\u0442 \u0432 \u0431\u043E\u0439 \u043A\u043B\u043E\u043D\u0430",
          icon: "/@/images/ico/ability/fury_7.png",
        },
        {
          text: "\u041F\u0440\u0438\u0448\u0435\u043B\u0435\u0446 \u043F\u0440\u0438\u0437\u044B\u0432\u0430\u0435\u0442 \u043D\u0430 \u043F\u043E\u043C\u043E\u0449\u044C \u043C\u0438\u043D\u0438-\u041F\u0440\u0438\u0448\u0435\u043B\u044C\u0446\u0430!",
          icon: "/@/images/ico/ability/alien_many.png",
        },
        {
          text: "\u043E\u0431\u044A\u0435\u0434\u0438\u043D\u044F\u0435\u0442 \u0442\u0440\u0435\u0445 \u043C\u0438\u043D\u0438-\u043F\u0440\u0438\u0448\u0435\u043B\u044C\u0446\u0435\u0432",
          icon: "/@/images/ico/ability/alien_uber.png",
        },
        {
          text: "\u043F\u0440\u0438\u0432\u043E\u0437\u0438\u0442 \u0432 \u0431\u043E\u0439 \u043D\u0430 \u0441\u0432\u043E\u0435\u043C \u041C\u0430\u0439\u0431\u0430\u0431\u0430\u0445\u0435",
          icon: "/@/images/obj/gifts2017/mers/invite-big.png",
        },
        {
          text: "\u043F\u0440\u043E\u0432\u043E\u0434\u0438\u0442 \u0443\u0434\u0430\u0440 \u0441 \u0431\u0435\u0441\u043F\u0438\u043B\u043E\u0442\u043D\u0438\u043A\u0430!",
          icon: "/@/images/ico/ability/bpla_abil.png",
        },
        {
          text: "\u041A\u043E\u0441\u043C\u0438\u0447\u0435\u0441\u043A\u0430\u044F \u041F\u044B\u043B\u044C \u043F\u0440\u0438\u0445\u043E\u0434\u0438\u0442 \u043D\u0430 \u043F\u043E\u043C\u043E\u0449\u044C",
          icon: "/@/images/ico/ability/cloud3.png",
        },
        {
          text: "\u0441\u0442\u0440\u0435\u043B\u044F\u0435\u0442 \u043A\u0430\u043A \u0432 \u043A\u0438\u043D\u043E",
          icon: "/@/images/ico/ability/gru_1.png",
        },
        {
          text: "\u0431\u044C\u0435\u0442 \u0441 \u043F\u043E\u043C\u043E\u0449\u044C\u044E \u043B\u0430\u043F\u0438\u0449\u0438",
          icon: "/@/images/ico/ability/lion_1.png",
        },
        {
          text: "\u043F\u0440\u0435\u0434\u044A\u044F\u0432\u0438\u0442\u044C \u0434\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u044B",
          icon: "/@/images/ico/ability/tetris_abil.png",
        },
        {
          text: "\u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u044F \u0414\u0436\u0435\u0439\u043B \u0411\u0440\u0435\u0439\u043A, \u0441\u043D\u0438\u043C\u0430\u0435\u0442",
          icon: "/@/images/loc/hacker/abil_2.png",
        },
        {
          text: "\u041A\u0430\u0442\u0443\u0448\u043A\u0443 \u0422\u0435\u0441\u043B\u0443",
          icon: "/@/images/obj/gifts2018/car/tesla_coil_128.png",
        },
        {
          text: "\u0425\u0430\u043A\u0435\u0440 [??] \u0447\u0438\u043F\u0438\u0440\u0443\u0435\u0442",
          icon: "/@/images/ico/ability/bigbro_2.png",
        },
        {
          text: "\u0425\u0430\u043A\u0435\u0440 \u043C\u043E\u0431\u0438\u043B\u0438\u0437\u0443\u0435\u0442\u0441\u044F \u0438 \u043F\u0440\u0438\u0445\u043E\u0434\u0438\u0442 \u043D\u0430 \u043F\u043E\u043C\u043E\u0449\u044C",
          icon: "/@/images/loc/hacker/abil_6.png",
        },
        {
          text: "\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u0441\u044F \u0411\u043E\u0441\u0441\u043E\u043C",
          icon: "/@/images/loc/squid2025/abils/3.png",
        },
        {
          text: "\u0433\u0440\u043E\u043C\u043A\u043E \u0447\u0438\u0442\u0430\u0435\u0442 QR-\u043A\u043E\u0434",
          icon: "/@/images/ico/ability/bigbro_3.png",
        },
        {
          text: "\u043F\u0440\u0438\u0437\u044B\u0432\u0430\u0435\u0442 \u0441\u0438\u043B\u044C\u043D\u0435\u0439\u0448\u0438\u0445 \u0434\u0443\u0445\u043E\u0432 \u0441\u043E\u043F\u0435\u0440\u043D\u0438\u043A\u043E\u0432",
          icon: "/@/images/ico/ability/abil_shaman_ultra.png",
        },
        { text: "\u041C\u044D\u0440", icon: "/@/images/ico/ability/major.png" },
        {
          text: "\u041C\u043E\u0441\u0413\u043E\u0441\u0421\u0442\u0440\u0430\u0445!",
          icon: "/@/images/obj/relict/rock72_128.png",
        },
        {
          text: "\u041F\u044B\u043B\u0430\u044E\u0449\u0438\u0439 \u0441\u043B\u0435\u0434",
          icon: "/@/images/ico/ability/car220.png",
        },
        {
          text: "\u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442 \u0434\u0443\u0431\u0438\u043D\u043E\u0447\u043A\u0443 \u0438 \u043D\u0430\u043D\u043E\u0441\u0438\u0442 50% \u0443\u0440\u043E\u043D\u0430",
          icon: "/@/images/ico/ability/omon_weapon.png",
        },
        {
          text: "\u043F\u0440\u0438\u0437\u044B\u0432\u0430\u0435\u0442 \u0428\u0442\u0443\u0440\u043C\u043E\u0432\u0438\u043A\u0430, \u0440\u0430\u0437\u043C\u0430\u0445\u0438\u0432\u0430\u044F \u0443\u0434\u043E\u0441\u0442\u043E\u0432\u0435\u0440\u0435\u043D\u0438\u0435\u043C",
          icon: "/@/images/obj/fight_item/migrant4_128.png",
        },
        {
          text: "\u0432\u044B\u0441\u0430\u0436\u0438\u0432\u0430\u0435\u0442 \u0432 \u0431\u043E\u0439 \u0414\u0435\u0441\u0430\u043D\u0442",
          icon: "/@/images/ico/ability/heli_cage.png",
        },
        {
          text: "\u0432\u043E\u0437\u0432\u0440\u0430\u0449\u0430\u0435\u0442\u0441\u044F \u0438 \u0441\u0431\u0440\u0430\u0441\u044B\u0432\u0430\u0435\u0442 \u0411\u0430\u043B\u043B\u0430\u0441\u0442",
          icon: "/@/images/ico/ability/afg.png",
        },
        {
          text: "\u043F\u0440\u043E\u043B\u0435\u0442\u0430\u0435\u0442 \u043D\u0430 \u0434\u0436\u0435\u0442\u0435 \u0438 \u0443\u0432\u0435\u043B\u0438\u0447\u0438\u0432\u0430\u0435\u0442 \u0441\u0432\u043E\u044E \u043C\u0430\u043A\u0441\u0438\u043C\u0430\u043B\u044C\u043D\u0443\u044E \u044F\u0440\u043E\u0441\u0442\u044C",
          icon: "/@/images/obj/cars/361-big.png",
        },
        {
          text: "\u043F\u0440\u043E\u0433\u043E\u043D\u044F\u0435\u0442 \u0432\u0441\u0435\u0445 \u0432\u0442\u043E\u0440\u044B\u0445 \u043F\u0438\u0442\u043E\u043C\u0446\u0435\u0432",
          icon: "/@/images/obj/../ico/ability/burrito_abil.png",
        },
        {
          text: "\u041F\u0440\u0438\u0448\u0435\u043B\u0435\u0446 \u0437\u0430\u0440\u0430\u0436\u0430\u0435\u0442 \u043F\u0430\u0440\u0430\u0437\u0438\u0442\u043E\u043C",
          icon: "/@/images/ico/ability/alien_par.png",
        },
        {
          text: "\u041C\u0430\u0440\u0441\u0438\u0430\u043D\u0438\u043D",
          icon: "/@/images/loc/mars/abils/abil5.png",
        },
        {
          text: "\u0440\u0430\u043A\u0435\u0442\u0443 DIY",
          icon: "/@/images/loc/rocket/rocket.png",
        },
        {
          text: "\u0433\u043E\u0440\u044F\u0447\u0443\u044E \u043A\u0430\u0440\u0442\u043E\u0448\u043A\u0443",
          icon: "/@/images/loc/mars/potato@2x.png",
        },
        {
          text: "\u0433\u0438\u043F\u043D\u043E\u0442\u0438\u0437\u0438\u0440\u0443\u0435\u0442",
          icon: "/@/images/ico/ability/abys_abil.png",
        },
        {
          text: "\u0422\u0438\u0442\u0430\u043D\u043E\u0441 \u0434\u0435\u043B\u0430\u0435\u0442 \u0432\u0435\u043B\u0438\u043A\u0438\u043C",
          icon: "/@/images/loc/tanos/talant_3.png",
        },
        {
          text: "\u0440\u043E\u0439 \u043F\u0447\u0451\u043B",
          icon: "/@/images/obj/bear_ability/bear_ability_1.png",
        },
        {
          text: "\u0440\u043E\u0439 \u043F\u0447\u0451\u043B",
          icon: "/@/images/obj/bear_ability/bear_ability_1.png",
        },
        {
          text: "\u0411\u041F\u041B\u0410",
          icon: "/@/images/obj/cars/338-big.png",
        },
        {
          text: "\u043F\u0440\u044F\u0447\u0435\u0442\u0441\u044F \u043F\u043E\u0434 \u043A\u0440\u044B\u043B\u043E\u043C \u0441\u0430\u043C\u043E\u043B\u0451\u0442\u0430 \u0438 \u0435\u0433\u043E \u0437\u0434\u043E\u0440\u043E\u0432\u044C\u0435 \u043D\u0435 \u043F\u0430\u0434\u0430\u0435\u0442 \u043D\u0438\u0436\u0435",
          icon: "/@/images/obj/cars/319-big.png",
        },
        {
          text: "\u043A\u0443\u0431\u0440\u0438\u043A-\u0440\u0443\u0431\u0438\u043A\u0430",
          icon: "/@/images/obj/gifts2025/ny/rubik/8_256.png",
        },
      ];
      function r(l, d) {
        return d || console.log(l), d.split(/\s+/).every((p) => l.includes(p));
      }
      let a = $("<div>").css({
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }),
        s = new Map();
      t.children().each(function () {
        let l = $(this),
          d = l.text();
        for (let { text: p, icon: g, action: f, condition: y } of o)
          r(d, p) &&
            (!y || y(l)) &&
            (p.includes("") &&
              (s.has(p) ||
                s.set(
                  p,
                  Be({
                    toggleText: `<img src="${g}" style="height:64px; width: 64px;" class="ability-log-icon" />`,
                    items: [],
                    className: "ability-log-container",
                    isOpen: !1,
                  })
                )),
            g && Gn(l, g),
            f && f(l),
            s.get(p).append(l));
        e &&
          d.includes(e) &&
          !d.toLowerCase().includes("\u043A\u043B\u043E\u043D") &&
          n.append(l);
      }),
        s.forEach((l) => a.append(l)),
        t.append(a);
      let c = Be({
        toggleText: "\u041C\u043E\u0438 \u043B\u043E\u0433\u0438",
        className: "me-logs",
        items: [n],
        isOpen: !0,
      }).css({
        outline: "4px inset lightseagreen",
        borderRadius: "2px",
        padding: "6px 0px",
      });
      !$(".me-logs").length && n.length > 0 && t.prepend(c);
    }
    function Hn(e) {
      var t = $("<div>").css("display", "flex").css("flexDirection", "column"),
        n,
        o = [],
        r = [],
        a = [];
      e.find("li").each(function () {
        var s = $(this),
          c = s.find(".player-rage");
        if (c.length) {
          var l = parseFloat(c.find(".percent").css("width"));
          s.hasClass("me")
            ? (n = s)
            : s.hasClass("dead")
            ? o.push(s)
            : s
                .find(".user")
                .text()
                .includes(
                  "\u0411\u0440\u0430\u0442 \u041C\u0438\u0445\u0430\u043B\u044B\u0447\u0430"
                )
            ? a.push({ li: s, rage: l })
            : r.push({ li: s, rage: l });
        }
      }),
        r.sort(function (s, c) {
          return c.rage - s.rage;
        }),
        a.sort(function (s, c) {
          return c.rage - s.rage;
        }),
        n && t.prepend(n),
        r.forEach(function (s) {
          t.append(s.li);
        }),
        a.forEach(function (s) {
          t.append(s.li);
        }),
        o.forEach(function (s) {
          t.append(s);
        }),
        e.prepend(t);
    }
    function Gn(e, t) {
      e.css({ display: "flex", alignItems: "center", gap: "4px" });
      let n = $("<img>").attr("src", t).css({ width: "32px", height: "32px" }),
        o = $("<span>").html(e.html());
      e.empty().append(n).append(o);
    }
    function zn() {
      return $(".me .user a[href*='player']")?.text();
    }
    function Z(e, t = "") {
      let n = $(`#${e}`);
      if (!n.length) {
        (n = $("<div>", { id: e }).css({
          position: "fixed",
          width: "50%",
          top: "30%",
          left: "50%",
          transform: "translateX(-50%)",
          minHeight: "35vh",
          "overflow-y": "auto",
          "overflow-x": "hidden",
          display: "flex",
          "flex-wrap": "wrap",
          "justify-content": "center",
          "align-items": "center",
          gap: "10px",
          padding: "10px",
          "border-radius": "8px",
          background: "rgba(0, 0, 0, 0.8)",
          "box-shadow": "0px 4px 10px rgba(0, 0, 0, 0.3)",
          "z-index": 9999,
          "scrollbar-width": "thin",
          "pointer-events": "auto",
          border: "none",
        })),
          t && n.attr("style", `${n.attr("style")}; ${t}`);
        let o = T({
            text: "X",
            onClick: () => {
              n.remove(), AngryAjax.reload();
            },
            title:
              "\u0417\u0430\u043A\u0440\u044B\u0442\u044C \u043E\u043A\u043D\u043E",
          }),
          r = $(o).css({
            position: "absolute",
            top: "2%",
            right: "2%",
            "z-index": 99999,
          });
        n.append(r), $("body").prepend(n);
      }
      return n;
    }
    var u = {};
    u.newstart = !0;
    u.appzone = 1;
    u.nextzone = 0;
    u.ss = {
      1: {
        zona: 3,
        goboss: 2,
        goper: [2, 0, 2],
        flapt: 0,
        flboss: "",
        fluseapt: 20,
      },
      2: {
        zona: 3,
        goboss: 13,
        goper: [3, 0, 13],
        flapt: 0,
        flboss: "",
        fluseapt: 20,
      },
      3: {
        zona: 2,
        goboss: 4,
        goper: [4, 0, 2],
        flapt: 0,
        flboss: "",
        fluseapt: 20,
      },
      4: {
        zona: 2,
        goboss: 5,
        goper: [5, 0, 3],
        flapt: 0,
        flboss: "",
        fluseapt: 20,
      },
      5: {
        zona: 2,
        goboss: 6,
        goper: [6, 0, 4],
        flapt: 0,
        flboss: "",
        fluseapt: 20,
      },
      6: {
        zona: 2,
        goboss: 7,
        goper: [7, 0, 5],
        flapt: 0,
        flboss: "",
        fluseapt: 30,
      },
      7: {
        zona: 2,
        goboss: 8,
        goper: [8, 0, 6],
        flapt: 0,
        flboss: "",
        fluseapt: 99,
      },
      8: {
        zona: 2,
        goboss: 9,
        goper: [11, 0, 7],
        flapt: 0,
        flboss: "",
        fluseapt: 99,
      },
      9: {
        zona: 2,
        goboss: 10,
        goper: [8, 0, 8],
        flapt: 0,
        flboss: "",
        fluseapt: 99,
      },
      10: {
        zona: 2,
        goboss: 0,
        goper: [9, 0, 9],
        flapt: 0,
        flboss: "boss",
        fluseapt: 99,
      },
      11: {
        zona: 1,
        goboss: 12,
        goper: [0, 0, 8],
        flapt: 0,
        flboss: "",
        fluseapt: 30,
      },
      12: {
        zona: 1,
        goboss: 0,
        goper: [0, 0, 11],
        flapt: 0,
        flboss: "box",
        fluseapt: 0,
      },
      13: {
        zona: 3,
        goboss: 14,
        goper: [2, 0, 14],
        flapt: 0,
        flboss: "",
        fluseapt: 20,
      },
      14: {
        zona: 3,
        goboss: 15,
        goper: [13, 0, 16],
        flapt: 0,
        flboss: "",
        fluseapt: 20,
      },
      15: {
        zona: 3,
        goboss: 17,
        goper: [14, 0, 14],
        flapt: 0,
        flboss: "",
        fluseapt: 20,
      },
      16: {
        zona: 4,
        goboss: 23,
        goper: [14, 0, 23],
        flapt: 0,
        flboss: "",
        fluseapt: 20,
      },
      17: {
        zona: 3,
        goboss: 21,
        goper: [15, 0, 15],
        flapt: 0,
        flboss: "",
        fluseapt: 20,
      },
      18: {
        zona: 4,
        goboss: 0,
        goper: [23, 0, 23],
        flapt: 0,
        flboss: "box",
        fluseapt: 70,
      },
      19: {
        zona: 5,
        goboss: 20,
        goper: [23, 0, 0],
        flapt: 0,
        flboss: "",
        fluseapt: 20,
      },
      20: {
        zona: 5,
        goboss: 0,
        goper: [19, 0, 0],
        flapt: 0,
        flboss: "",
        fluseapt: 20,
      },
      21: {
        zona: 3,
        goboss: 22,
        goper: [17, 0, 17],
        flapt: 0,
        flboss: "",
        fluseapt: 0,
      },
      22: {
        zona: 3,
        goboss: 0,
        goper: [21, 0, 21],
        flapt: 0,
        flboss: "boss",
        fluseapt: 99,
      },
      23: {
        zona: 4,
        goboss: 18,
        goper: [16, 0, 19],
        flapt: 0,
        flboss: "",
        fluseapt: 70,
      },
    };
    u.zona = {
      1: { boss: 12 },
      2: { boss: 10 },
      3: { boss: 22 },
      4: { boss: 18 },
      5: { boss: 20 },
    };
    u.obj = { 12: !0, 10: !0, 22: !0, 18: !0 };
    u.apt = {};
    u.empty = function () {
      for (var e in u.dungObj.rooms)
        if (!u.dungObj.rooms[e].passed && u.ss[e].zona != 5) return !1;
      return !0;
    };
    u.theend = function () {
      AngryAjax.reload(),
        showAlert(
          "\u0412\u0441\u0435 \u043F\u0440\u043E\u0439\u0434\u0435\u043D\u043E",
          "\u041C\u043E\u0436\u0435\u0442\u0435 \u0432\u044B\u0439\u0442\u0438 \u0438\u0437 \u043F\u043E\u0434\u0437\u0435\u043C\u043A\u0438."
        );
    };
    u.xod = function () {
      var e, t;
      $.get(
        "/dungeon/inside/",
        function (n) {
          if (
            ((response = n.content),
            n && n.return_url && n.return_url == "/dungeon/")
          ) {
            showAlert(
              "\u041D\u0435 \u0441\u043F\u0443\u0441\u0442\u0438\u043B\u0438\u0441\u044C",
              "\u0421\u043F\u0443\u0441\u0442\u0438\u0442\u0435\u0441\u044C \u0432 \u043E\u0434\u0438\u043D\u043E\u0447\u043D\u0443\u044E \u043F\u043E\u0434\u0437\u0435\u043C\u043A\u0443 \u0441\u043F\u0435\u0440\u0432\u0430."
            ),
              setTimeout(u.xod, 5e3);
            return;
          }
          if (n && n.return_url && n.return_url.search("/fight/") != -1) {
            console.log(
              "\u0413\u0440\u0443\u043F\u043F\u043E\u0432\u043E\u0439 \u0431\u043E\u0439 "
            ),
              setTimeout(u.xod, 5e3);
            return;
          }
          (u.dungObj = $.parseJSON(
            n.content.match(/var json = ({[\s\S]*});/m)[1]
          )),
            console.log(u.dungObj);
          var o = Number(u.dungObj.room_players[player.id].position);
          if (u.newstart) {
            console.log(
              "\u0438\u043D\u0438\u0446\u0438\u0430\u043B\u0438\u0437\u0430\u0446\u0438\u044F..."
            ),
              (u.newstart = !1);
            for (t in u.obj)
              u.ss[t].flboss == "boss" &&
                (u.dungObj.objects[t] && u.dungObj.objects[t].length != 0
                  ? (u.obj[t] = !0)
                  : (u.obj[t] = !1));
          }
          console.log("\u043A\u043B\u0435\u0442\u043A\u0430 " + o);
          var r = u.ss[o].zona,
            a = u.zona[r].boss,
            s = u.ss[o].flapt;
          if (u.ss[o].flboss && u.obj[o]) {
            console.log(
              "\u044E\u0437\u0430\u0435\u043C \u043E\u0431\u044A\u0435\u043A\u0442 \u0432 " +
                o
            ),
              postUrl(
                "/dungeon/useobject/",
                { action: "useobject", room: o, object: 0 },
                "post",
                function (c) {
                  c.result && (u.obj[o] = !1), u.xod();
                },
                "json"
              );
            return;
          }
          if (u.empty()) {
            u.theend();
            return;
          }
          s > 0 && u.apt[s]
            ? ((e = s),
              console.log(
                "\u0438\u0434\u0435\u043C \u0437\u0430 \u0430\u043F\u0442\u0435\u0447\u043A\u043E\u0439 \u043D\u0430 " +
                  e
              ))
            : !u.dungObj.rooms[a].passed ||
              (u.ss[a].flboss == "boss" &&
                u.dungObj.objects[a] &&
                u.dungObj.objects[a].length != 0)
            ? (u.ss[a].flboss == "boss" &&
                u.dungObj.objects[a] &&
                u.dungObj.objects[a].length != 0 &&
                (u.obj[o] = !0),
              (e = u.ss[o].goboss),
              console.log(
                "\u0438\u0434\u0435\u043C \u0432 \u043D\u0430\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0438 \u0431\u043E\u0441\u0441\u0430 \u043D\u0430 " +
                  e
              ))
            : ((u.nextzone = r + u.appzone),
              u.nextzone > 5 &&
                ((u.appzone = -1), (u.nextzone = r + u.appzone)),
              u.nextzone < 1 && ((u.appzone = 1), (u.nextzone = r + u.appzone)),
              (e = u.ss[o].goper[u.appzone + 1]),
              console.log(
                "\u0438\u0434\u0435\u043C \u043A \u043F\u0435\u0440\u0435\u0445\u043E\u0434\u0443 \u0432 \u0437\u043E\u043D\u0443 " +
                  u.nextzone +
                  " \u043D\u0430 " +
                  e
              )),
            $.post(
              "/dungeon/gotoroom/",
              { referrer: "/dungeon/inside/", action: "gotoroom", room: e },
              function (c) {
                AngryAjax.reload(), u.xod();
              },
              "json"
            );
        },
        "json"
      );
    };
    function Xn() {
      u.xod();
    }
    var Nt = Xn;
    function Ot({ title: e, children: t = [] }) {
      let n = $(`<div class="block-bordered">
    <ins class="t l"><ins></ins></ins><ins class="t r"><ins></ins></ins>
    <div class="center clear">
      <h3>${e}</h3>
      <div class="petarena-training-description"></div>
    </div>
    <ins class="b l"><ins></ins></ins><ins class="b r"><ins></ins></ins>
  </div>`),
        o = n.find(".petarena-training-description");
      return t.forEach((r) => o.append(r)), n;
    }
    async function Vn(e) {
      let t = await h(".petarena-training", `/petarena/train/${e}/`);
      if (!t) return;
      let n;
      return (
        (n = $(t).find(".abilities.hint-msg")),
        n.length || (n = $(t).find(".pet-info").next()),
        (n = n.find(".object-thumb").filter((o, r) => {
          let a = $(r),
            s = a.find(".action").length,
            c = a.find(".timer"),
            l = c.length;
          return countdown(c), s || l;
        })),
        console.log(n),
        n
      );
    }
    function Wn() {
      return $(".object-thumb")
        .map((e, t) => {
          let n = $(t);
          n.css({ height: "auto" });
          let r = n
            .find(
              ".action span:contains('\u043E\u0431\u0443\u0447\u0438\u0442\u044C')"
            )
            .parent()
            .attr("onclick")
            ?.match(/\/(\d+)\//)?.[1];
          if (r) return r;
        })
        .get();
    }
    async function Kn() {
      let e = Wn(),
        t = $('<div id="pets-abilities"></div>').css({
          display: "flex",
          flexWrap: "wrap",
          maxWidth: "330px",
          gap: "4px",
          overflow: "auto",
          justifyContent: "center",
          alignItems: "center",
        });
      console.log(e);
      for (let o of e) {
        let r = await Vn(o);
        t.append(r);
      }
      let n = Ot({
        title:
          "\u0410\u0431\u0438\u043B\u043A\u0438 \u043F\u0438\u0442\u043E\u043C\u0446\u0435\u0432",
        children: [t],
      });
      $(".show-abilities-btn").first().after(n);
    }
    async function Et() {
      if ($("#pets-table").length) return;
      let e = T({
        text: "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0430\u0431\u0438\u043B\u043A\u0438 \u043F\u0438\u0442\u043E\u043C\u0446\u0435\u0432",
        onClick: async () => await Kn(),
        className: "show-abilities",
        disableAfterClick: !0,
      });
      $(".dopings-cell").first().prepend(e),
        $("#equipment-accordion .object-thumbs")
          .first()
          .children(".object-thumb")
          .each((r, a) => {
            let s = $(a);
            s.css({ height: "auto" });
            let c = s
                .find(
                  ".action span:contains('\u043E\u0431\u0443\u0447\u0438\u0442\u044C')"
                )
                .parent(),
              l = c.attr("onclick")?.match(/\/(\d+)\//)?.[1];
            if (!l) return;
            $("<div>", {
              class: "take-pet action",
              html: "<span>\u0432 \u0431\u043E\u0439</span>",
              click: function () {
                petarenaSetActive(l, "battle");
              },
            }).insertAfter(c);
          });
      let t = $(".inventary");
      t.find("tr").each(function () {
        let r = $(this).find("td"),
          a = r.eq(0).children().first(),
          s = r.eq(1).children().first();
        a.length && t.find("tr:first td:first").append(a),
          s.length && t.find("tr:first td:last").append(s),
          r.eq(0).is(":empty") && r.eq(1).is(":empty") && $(this).remove();
      });
      let n = await h("table", "/petarena/cage-relic/");
      if (!n) return;
      $(n)
        .find("#equipment-accordion, dd, .object-thumbs")
        .css({ width: "auto", scrollbarWidth: "none", overflowY: "scroll" })
        .attr("id", "pets-table"),
        t.find("tr:first td:nth-child(2)").append(n);
      let o = await h("table", "/petarena/cage/");
      o &&
        ($(o).find("#equipment-accordion, dd, .object-thumbs").css({
          width: "auto",
          height: "auto",
          scrollbarWidth: "none",
          overflowY: "scroll",
        }),
        t.find("tr:first td:nth-child(2)").append(o));
    }
    var Jn = [
        {
          text: "\u{1F354}",
          title:
            "\u0420\u0430\u0431\u043E\u0442\u0430 \u0438 \u043F\u0430\u0442\u0440\u0443\u043B\u044C",
          onClick: async () => {
            await E(1), await N(10);
          },
        },
        {
          text: "\u{1F400}",
          title:
            "\u041A\u0440\u044B\u0441\u044B \u0430\u0432\u0442\u043E\u043F\u0438\u043B\u043E\u0442",
          onClick: async () => await R(5),
        },
        {
          text: "\u{1F4B5}",
          title:
            "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0432\u0430\u043B\u044E\u0442\u0443",
          className: "show-currency",
          onClick: async (e) => {
            let t = e.currentTarget,
              n = await Zn();
            $("#currency-container").length
              ? $("#currency-container").replaceWith(n)
              : (n.hide(), $(t).parent().append(n), n.slideToggle());
          },
          disableAfterClick: !1,
        },
        {
          text: "\u{1F52E}",
          title: "\u0421\u0438\u0440\u0438",
          onClick: async () => await ge(),
        },
        {
          text: "\u{1F17F}\uFE0F",
          title: "\u0414\u044D\u043F\u0441",
          onClick: async () => await Pe(),
        },
        {
          text: "\u2604\uFE0F",
          title:
            "\u0414\u0443\u0445 \u041A\u043E\u043C\u043C\u0443\u043D\u0438\u0437\u043C\u0430",
          onClick: async () => await qe(),
        },
        {
          text: "\u{1F44A}",
          title:
            "10 \u0431\u043E\u0435\u0432 \u0432 \u0437\u0430\u043A\u043E\u0443\u043B\u043A\u0438 (\u041D\u0423\u0416\u0415\u041D \u041C\u0410\u0416\u041E\u0420)",
          onClick: async () => await Fe(),
          disableAfterClick: !1,
        },
        {
          text: '<img src="/@/images/obj/jobs/item6.png" style="width: 16px; height: 16px; transform: scale(1.5);">',
          onClick: fe,
          title:
            "\u041A\u0443\u0448\u0430\u0442\u044C \u0441\u043D\u0438\u043A\u0435\u0440\u0441",
          disableAfterClick: !1,
        },
        {
          text: "\u{1F5FC}",
          title:
            "\u0422\u0443\u0440\u0435\u043B\u044C + \u043C\u0435\u0442\u0430\u043B\u043B\u043E\u0434\u0435\u0442\u0435\u043A\u0442\u043E\u0440 (\u0435\u0441\u043B\u0438 \u0435\u0441\u0442\u044C)",
          onClick: async () => {
            await fetch("/turret/23018/", {
              headers: {
                accept: "*/*",
                "accept-language": "en-GB,en;q=0.9",
                "content-type":
                  "application/x-www-form-urlencoded; charset=UTF-8",
                "sec-fetch-dest": "empty",
                "sec-fetch-mode": "cors",
                "sec-fetch-site": "same-origin",
                "x-requested-with": "XMLHttpRequest",
              },
              referrer: new URL(window.location.href).origin + "/turret/23018/",
              body: "action=search&__ajax=1&return_url=%2Fturret%2F23018%2F",
              method: "POST",
              mode: "cors",
            }),
              await fetch(
                new URL(window.location.href).origin + "/turret/23018/",
                {
                  headers: {
                    accept: "*/*",
                    "accept-language": "en-GB,en;q=0.9",
                    "content-type":
                      "application/x-www-form-urlencoded; charset=UTF-8",
                    "sec-fetch-dest": "empty",
                    "sec-fetch-mode": "cors",
                    "sec-fetch-site": "same-origin",
                    "x-requested-with": "XMLHttpRequest",
                  },
                  referrer:
                    new URL(window.location.href).origin + "/turret/23018/",
                  body: "action=metaldetector&__ajax=1&return_url=%2Fturret%2F23018%2F",
                  method: "POST",
                  mode: "cors",
                }
              ),
              await fetch(
                new URL(window.location.href).origin + "/turret/23018/",
                {
                  headers: {
                    accept: "*/*",
                    "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
                    "content-type":
                      "application/x-www-form-urlencoded; charset=UTF-8",
                    "x-requested-with": "XMLHttpRequest",
                  },
                  referrer:
                    new URL(window.location.href).origin + "/turret/23018/",
                  body: "action=install",
                  method: "POST",
                  mode: "cors",
                  credentials: "include",
                }
              ),
              AngryAjax.goToUrl(AngryAjax.getCurrentUrl());
          },
        },
        {
          text: "\u{1F93A}",
          title:
            "\u0417\u0430\u043F\u0438\u0441\u044C \u043D\u0430 \u0445\u0430\u043E\u0442 \u0437\u0430 30 \u0441\u0435\u043A\u0443\u043D\u0434 \u0434\u043E \u0431\u043E\u044F, \u043A\u0430\u0436\u0434\u044B\u0435 15 \u043C\u0438\u043D\u0443\u0442.",
          onClick: Re,
        },
        {
          text: "\u{1F454}",
          title: `\u0417\u0430\u043F\u0438\u0441\u044C \u043D\u0430 \u043F\u0440\u043E\u0442.
(\u0412\u043E\u043A\u0437\u0430\u043B\u044C\u043D\u044B\u0439)`,
          onClick: ze,
          disableAfterClick: !1,
        },
        {
          text: "\u26A1\uFE0F",
          title:
            "\u041F\u0440\u0438\u043B\u0438\u0432 \u0431\u043E\u0434\u0440\u043E\u0441\u0442\u0438 (\u0411\u0430\u043D\u0437\u0430\u0439!).",
          onClick: Xe,
          disableAfterClick: !1,
        },
        {
          text: "\u26CF\uFE0F",
          title:
            "\u0421\u043F\u0443\u0441\u043A \u0432 \u043C\u0435\u0442\u0440\u043E \u043A\u0430\u0436\u0434\u044B\u0435 10 \u043C\u0438\u043D\u0443\u0442. (\u041A\u043E\u043B\u043B\u0435\u043A\u0446\u0438\u044F \u0428\u0435\u043B\u043A\u0443\u043D\u0447\u0438\u043A)",
          onClick: async () => await oe(),
        },
        {
          text: "\u{1F6A9}",
          title:
            "\u0421\u043E\u0431\u0438\u0440\u0430\u0435\u043C \u0434\u0435\u0442\u0430\u043B\u0438 \u0411\u0440\u043E\u043D\u0435\u043F\u043E\u0435\u0437\u0434\u0430 \u0420\u0435\u0432\u043E\u043B\u044E\u0446\u0438\u0438",
          onClick: async () => await O(),
        },
        {
          text: "\u{1F573}\uFE0F",
          title:
            "\u041E\u0434\u0438\u043D\u043E\u0447\u043D\u0430\u044F \u043F\u043E\u0434\u0437\u0435\u043C\u043A\u0430, \u0430\u0432\u0442\u043E\u043F\u0440\u043E\u0445\u043E\u0436\u0434\u0435\u043D\u0438\u0435",
          onClick: Nt,
        },
      ],
      Yn = [
        {
          href: "/dungeon",
          text: "\u{1F573}\uFE0F \u041F\u043E\u0434\u0437\u0435\u043C\u043A\u0430",
        },
        {
          href: "/neftlenin/",
          text: "\u{1F6E2}\uFE0F \u041D\u0435\u0444\u0442\u044C",
        },
        { href: "/metro/", text: "\u{1F400} \u041A\u0440\u044B\u0441\u044B" },
        { href: "/natal2026/", text: "\u{1F3E6} \u041D\u0430\u0442\u0430\u043B" },
        { href: "/square/tvtower/", text: "\u{1F4FA} \u0422\u0412" },
        { href: "/nightclub/", text: " \u041A\u043B\u0443\u0431" },
        { href: "/factory/mf/", text: "\u{1F3AF} \u0417\u0430\u0432\u043E\u0434" },
        {
          href: "/home/relic/",
          text: "\u{1F9E9} \u0420\u0435\u043B\u0438\u043A\u0442\u044B",
        },
        {
          href: "/labubu/",
          text: "\u2728 Лабубу",
        },
        {
          href: "/berezka/section/mixed/",
          text: "\u{1F6CD}\uFE0F \u0411\u0435\u0440\u0435\u0437\u043A\u0430",
        },
        {
          href: "/metrowar/clan/",
          text: "\u{1F687} \u041C\u0435\u0442\u0440\u043E\u0432\u0430\u0440",
        },
        {
          href: "/sovet/career/",
          text: "\u{1F454} \u0413\u043E\u0441\u041F\u0440\u043E\u043C",
        },
        { href: "/squid/", text: "\u{1F9AE} \Кальмар" },
        { href: "/travel2/", text: "\u{1F30D} \u0420\u0435\u0439\u0434\u044B" },
        {
          href: "/automobile/ride/",
          text: "\u{1F695} \u041F\u043E\u0435\u0437\u0434\u043A\u0430",
        },
      ];
    function j({ title: e, img: t, text: n }) {
      let o = $("<div>").css({
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
          gap: "8px",
          borderRadius: "5px",
          overflow: "hidden",
        }),
        r = $("<span>").text(n),
        a = $("<img>").attr("src", t).css({
          width: "84px",
          height: "84px",
          objectFit: "cover",
          objectPosition: "right",
        });
      t && o.append(a), o.append(r), showAlert(e, o.prop("outerHTML"));
    }
    async function We() {
      try {
        let e = $('<div id="assistant-container"></div>').css({
          position: "absolute",
          display: "flex",
          maxWidth: "120px",
          maxHeight: "600px",
          height: "auto",
          gap: "20px",
          flexDirection: "column",
          alignItems: "flex-end",
          backgroundColor: "rgb(255, 244, 225)",
          top: "258px",
          padding: "12px 10px",
          borderWidth: "2px",
          borderStyle: "solid",
          borderColor: "rgb(209, 148, 92)",
          borderRadius: "12px",
          zIndex: "999999",
        });
        $(".body-bg").append(e),
          e.hide(),
          $(document).on("click", () => e.hide()),
          e.on("click", (n) => n.stopPropagation()),
          $(document).on("contextmenu", (n) => {
            n.preventDefault(),
              e.css({ left: n.pageX, top: n.pageY }).slideToggle("fast");
          });
        let t = $('<div id="assistant-autopilot"></div>').css({
          display: "flex",
          gap: "8px",
          width: "100%",
          minWidth: "80px",
          flexWrap: "wrap",
          justifyContent: "space-around",
        });
        Jn.forEach(
          ({
            text: n,
            title: o,
            onClick: r,
            condition: a,
            disableAfterClick: s,
          }) => {
            if (a === !1) return;
            let c = T({ text: n, title: o, onClick: r, disableAfterClick: s });
            t.append(c);
          }
        ),
          e.append(t);
      } catch (e) {
        console.log(
          `\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043D\u0430\u0440\u0438\u0441\u043E\u0432\u0430\u0442\u044C \u043F\u0430\u043D\u0435\u043B\u044C \u043D\u0430\u0432\u0438\u0433\u0430\u0446\u0438\u0438.
`,
          e
        );
      }
    }
    async function Ke() {
      if ($("#navbar-links").length > 0) return;
      let e = $('<div id="navbar-links" class="borderdata"></div>').css({
        display: "flex",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: "18px 48px",
        alignItems: "center",
        padding: "6px 12px",
        zIndex: "102",
        border: "2px solid papayawhip",
        background: "#f9f6ec",
        borderRadius: "8px",
        margin: "14px",
        boxShadow: "rgba(0, 0, 0, 0.1) 0px 0px 10px 5px",
      });
      Yn.forEach(({ href: n, text: o, onClick: r }) => {
        let a = $("<a></a>").text(o).css("text-decoration", "none");
        r
          ? a.attr("href", "#").on("click", (s) => {
              s.preventDefault(), r();
            })
          : a.attr({
              href: n,
              onclick: "return AngryAjax.goToUrl(this, event);",
            }),
          e.append(a);
      }),
        $("#main").children().eq(1).before(e);
    }
    async function Zn() {
      let e = await h(".borderdata", "/berezka/section/mixed/"),
        t = $('<div id="currency-container"></div>');
      t.css({
        width: "100%",
        "min-width": "120px",
        display: "flex",
        "flex-wrap": "wrap",
        gap: "12px 2px",
        "justify-content": "space-between",
      });
      let n = [...Array.from(e.children)].map((o) => {
        let r = o.innerText,
          a = parseInt(r.replace(/[^0-9]/g, ""), 10);
        return (
          isNaN(a) ||
            ((o.title = r),
            (o.innerHTML = W(a) + o.querySelector("i").outerHTML)),
          $(o).css({ display: "inline-flex", alignItems: "center" }),
          o
        );
      });
      return t.empty().append(n), t;
    }
    async function xe() {
      if (AngryAjax.getCurrentUrl() !== "/player/") {
        console.log("[redrawMain] Not on /player page.");
        return;
      }
      location.pathname.search(/\/player\/$/) !== -1 && Dt();
      function e() {
        (document.querySelector(
          "#content > table.inventary > tbody > tr > td.equipment-cell > div"
        ).style.width = "577px"),
          (document.querySelector(
            "#content > table.inventary > tbody > tr > td.equipment-cell > div > dl"
          ).style.width = "577px"),
          (document.querySelector(
            "#content > table.inventary > tbody > tr > td.equipment-cell > div > dl > dd"
          ).style.width = "577px");
      }
      function t() {
        if (
          ((document.querySelector("#dopings-accordion").style.width = "80px"),
          (document.querySelector("#dopings-accordion > dd").style.width =
            "80px"),
          $("#dopings-accordion > dd > .object-thumbs").css({
            height: "955.5px",
          }),
          $(".action.use-all-siri").length)
        )
          return;
        let r = $(`
      <span></span>
    `);

          $(
            '.object-thumbs[htab="inventory"] img[src="/@/images/obj/phones/siri_64.png"]'
          )
            .parent()
            .append(r);
      }
      function n() {
        (document.querySelector("#pet-accordion").style.width = "220px"),
          (document.querySelector(
            "#pet-accordion > dd > div.object-thumbs"
          ).style.width = "220px");
      }
      let o = document.querySelector(
        "#content > table.inventary > tbody > tr > td.equipment-cell > div > dl > dd > div:nth-child(1)"
      );
      t(),
        e(),
        n(),
        Dt(),
        Qn(),
        o &&
          o.offsetHeight < 300 &&
          (console.log("[i] toggle inventory expand"),
          inventaryExpand.toggle());
    }
    var Dt = function () {
        typeof localStorage.mw_alerts > "u" && (localStorage.mw_alerts = "[]");
        let alertsData = JSON.parse(localStorage.mw_alerts);
        if (alertsData.length > 0) {
          for (var i in alertsData)
            showAlert(
              "\u041E\u043F\u043E\u0432\u0435\u0449\u0435\u043D\u0438\u0435",
              alertsData[i]
            );
          (alertsData = []), (localStorage.mw_alerts = "[]");
        }
        (window.parseData = function (e, t) {
          var n = JSON.parse(e);
          console.log(n);
          var o = new Array();
          for (var r in n.alerts) o.push(n.alerts[r].text);
          for (var a in n.inventory)
            if ("inventory-" + n.inventory[a].code + "-btn" == t) {
              var s = { id: n.inventory[a].id, alerts: o };
              return s;
            }
          var s = { alerts: o };
          return s;
        }),
          (window.parseDataItem = function (e, t) {
            var n = JSON.parse(e);
            console.log(n);
            var o = new Array();
            for (var r in n.alerts) o.push(n.alerts[r].text);
            for (var a in n.inventory)
              if ("/@/images/obj/" + n.inventory[a].image == t) {
                var s = { id: n.inventory[a].id, alerts: o };
                return s;
              }
            var s = { alerts: o };
            return s;
          }),
          (window.buyNextGift = function (e, t, n, o, r, a) {
            typeof r > "u" &&
              (r = "\u041F\u043E\u0434\u0430\u0440\u043E\u043A"),
              e > 0
                ? $.get("/player/json/" + o + "/" + t + "/", function (s) {
                    moswar.showPopup(
                      r + " \u043E\u0442\u043A\u0440\u044B\u0442!",
                      "\u041E\u0441\u0442\u0430\u043B\u043E\u0441\u044C: " +
                        (e - 1),
                      4e3
                    );
                    var c = parseData(s, n);
                    if (typeof c.id < "u") {
                      var l = JSON.parse(localStorage.mw_alerts);
                      for (var d in c.alerts) l.push(c.alerts[d]);
                      (localStorage.mw_alerts = JSON.stringify(l)),
                        buyNextGift(e - 1, c.id, n, o, r, a);
                    } else {
                      var l = JSON.parse(localStorage.mw_alerts);
                      for (var d in c.alerts) l.push(c.alerts[d]);
                      (localStorage.mw_alerts = JSON.stringify(l)),
                        a == "1"
                          ? ((localStorage.listGiftsN =
                              Number(localStorage.listGiftsN) - 1),
                            Number(localStorage.listGiftsN) < 1 &&
                              setTimeout("AngryAjax.goToUrl('/player/');", 1e3))
                          : setTimeout("AngryAjax.goToUrl2('/player/');", 2e3);
                    }
                  })
                : a == "1"
                ? ((localStorage.listGiftsN =
                    Number(localStorage.listGiftsN) - 1),
                  Number(localStorage.listGiftsN) < 1 &&
                    setTimeout("AngryAjax.goToUrl2('/player/');", 1e3))
                : setTimeout("AngryAjax.goToUrl2('/player/');", 2e3);
          });
        var buyNextItem = function (e, t, n, o, r, a) {
          typeof r > "u" && (r = "\u041F\u0440\u0435\u0434\u043C\u0435\u0442"),
            e > 0
              ? $.get("/player/json/" + o + "/" + t + "/", function (s) {
                  moswar.showPopup(
                    r + " \u043E\u0442\u043A\u0440\u044B\u0442!",
                    "\u041E\u0441\u0442\u0430\u043B\u043E\u0441\u044C: " +
                      (e - 1),
                    4e3
                  );
                  var c = parseDataItem(s, n);
                  if (typeof c.id < "u") {
                    var l = JSON.parse(localStorage.mw_alerts);
                    for (var d in c.alerts) l.push(c.alerts[d]);
                    (localStorage.mw_alerts = JSON.stringify(l)),
                      buyNextItem(e - 1, c.id, n, o, r, a);
                  } else {
                    var l = JSON.parse(localStorage.mw_alerts);
                    for (var d in c.alerts) l.push(c.alerts[d]);
                    (localStorage.mw_alerts = JSON.stringify(l)),
                      a == "1"
                        ? ((localStorage.listGiftsN =
                            Number(localStorage.listGiftsN) - 1),
                          Number(localStorage.listGiftsN) < 1 &&
                            setTimeout("AngryAjax.goToUrl2('/player/');", 1e3))
                        : setTimeout("AngryAjax.goToUrl2('/player/');", 2e3);
                  }
                })
              : a == "1"
              ? ((localStorage.listGiftsN =
                  Number(localStorage.listGiftsN) - 1),
                Number(localStorage.listGiftsN) < 1 &&
                  setTimeout("AngryAjax.goToUrl2('/player/');", 1e3))
              : setTimeout("AngryAjax.goToUrl2('/player/');", 2e3);
        };
        (window.multOpenGift = function (e) {
          var t = $(e).parent().parent().find("img").attr("data-id"),
            n = $(e).parent().parent().find(".action").attr("id"),
            o = $(e).parent().parent().find(".action").attr("data-action"),
            r = [];
          r.push({
            title: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C",
            callback: function (a) {
              (alertsData = []),
                buyNextGift(
                  $("#multbuy").attr("value"),
                  t,
                  n,
                  o,
                  m.items[t].info.title,
                  "0"
                ),
                closeAlert(a);
            },
          }),
            r.push({
              title: "\u041E\u0442\u043C\u0435\u043D\u0430",
              callback: null,
            }),
            showConfirm(
              '<p align="center">\u041A\u043E\u043B\u0438\u0447\u0435\u0441\u0442\u0432\u043E: <input id="multbuy" value="' +
                $(e)
                  .parent()
                  .parent()
                  .find(".count")
                  .text()
                  .replace(/#/gi, "") +
                '"></p>',
              r,
              {
                __title:
                  "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u043C\u043D\u043E\u0433\u043E :)",
              }
            );
        }),
          (window.multOpenItem = function (e) {
            var t = $(e).parent().parent().find("img").attr("data-id"),
              n = $(e).parent().parent().find("img").attr("src"),
              o = $(e).parent().parent().find(".action").attr("data-action"),
              r = [];
            r.push({
              title: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C",
              callback: function (a) {
                (alertsData = []),
                  buyNextItem(
                    $("#multbuy").attr("value"),
                    t,
                    n,
                    o,
                    m.items[t].info.title,
                    "0"
                  ),
                  closeAlert(a);
              },
            }),
              r.push({
                title: "\u041E\u0442\u043C\u0435\u043D\u0430",
                callback: null,
              }),
              showConfirm(
                '<p align="center">\u041A\u043E\u043B\u0438\u0447\u0435\u0441\u0442\u0432\u043E: <input id="multbuy" value="' +
                  $(e)
                    .parent()
                    .parent()
                    .find(".count")
                    .text()
                    .replace(/#/gi, "") +
                  '"></p>',
                r,
                {
                  __title:
                    "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u043C\u043D\u043E\u0433\u043E :)",
                }
              );
          }),
          (window.initializePlayerPageEnhancements = function () {
            window.enhancePetItems(),
              window.enhanceEquipmentItems(),
              window.handleInventoryEnhancements();
          }),
          (window.enhancePetItems = function () {
            $('.object-thumb img[data-type="pet"]').each(function () {
              let e = $(this);
              if (
                e
                  .parent()
                  .find(".action")
                  .attr("onclick")
                  .match(/train\/\d+\/'/)
              ) {
                let n = e.attr("data-id"),
                  r = `\u0412\u0430\u0448 \u043F\u0438\u0442\u043E\u043C\u0435\u0446 ${m.items[
                    n
                  ].info.title.replace(
                    /"/g,
                    ""
                  )} \u0441\u0434\u0435\u043B\u0430\u043D \u0430\u043A\u0442\u0438\u0432\u043D\u044B\u043C!`,
                  s = `
          <div style="position: absolute">
            <span class="agree" onclick="${`petarenaSetActive(${n}, 'battle'); moswar.showPopup('\u041F\u0438\u0442\u043E\u043C\u0435\u0446', '${r}', 5000);`}" style="cursor: pointer">
              <i></i>
            </span>
          </div>`;
                e.parent().prepend(s);
              }
            });
          }),
          (window.enhanceEquipmentItems = function () {
            $('.equipment-cell .object-thumb .action[data-action="use"]').each(
              function () {
                let e = $(this);
                e.prev(".multi-open").length === 0 &&
                  e.next(".multi-open").length === 0 &&
                  e.parent().prepend(`
          <b class="multi-open" style="cursor: pointer; background-color: #fdf179; color: green; font-size: 11px; position: absolute; margin: 0 1px;" onclick="multOpenItem(this);">
            [#]
          </b>`);
              }
            ),
              $('.equipment-cell .object-thumb img[data-type="gift"]').each(
                function () {
                  let e = $(this);
                  e.prev(".multi-open").length === 0 &&
                    e.next(".count").length === 1 &&
                    e.before(`
          <b class="multi-open" style="cursor: pointer; background-color: #fdf179; color: green; font-size: 11px; position: absolute; margin: 0 1px;" onclick="multOpenGift(this);">
            [#]
          </b>`);
                }
              );
          }),
          (window.handleInventoryEnhancements = function () {
            setTimeout(() => {
              moveInventoryItemsToCategories();
            }, 150);
          }),
          (window.moveInventoryItemsToCategories = function () {
            let e = '.object-thumbs[htab="inventory"]',
              t = '.object-thumbs[htab="clothes"]';
            $(`${e} img[src$="box_perfume.png"],
       ${e} img[src$="gift-wolf.png"],
       ${e} img[src$="gold_phone_cert.png"],
       ${e} img[src$="eye_phone_cert.png"]`)
              .parents(".object-thumb")
              .appendTo(e),
              $(`${t} img[data-type="talisman"],
       ${t} img[data-type="cologne"]`)
                .parents(".object-thumb")
                .prependTo(t),
              $(`${t} img[data-type="phone"]`)
                .parents(".object-thumb")
                .appendTo(t);
          }),
          location.pathname.endsWith("/player/") &&
            (eval(
              "AngryAjax.goToUrl2 = " +
                AngryAjax.goToUrl
                  .toString()
                  .replace("url = url.replace('#', '');", "")
            ),
            initializePlayerPageEnhancements());
      },
      Qn = function () {
        typeof window.GM_deleteValue > "u" &&
          ((window.GM_addStyle = (e) => {
            let t = document.createElement("style");
            (t.textContent = e), document.head.appendChild(t);
          }),
          (window.GM_deleteValue = (e) => {
            localStorage.removeItem(e);
          }),
          (window.GM_getValue = (e, t) => {
            let n = localStorage.getItem(e);
            if (n === null) return t;
            let o = n.charAt(0),
              r = n.slice(1);
            switch (o) {
              case "b":
                return r === "true";
              case "n":
                return Number(r);
              default:
                return r;
            }
          }),
          (window.GM_log = (e) => {
            console.log(e);
          }),
          (window.GM_openInTab = (e) => {
            window.open(e, "_blank");
          }),
          (window.GM_registerMenuCommand = (e, t) => {}),
          (window.GM_setValue = (e, t) => {
            let n;
            if (typeof t == "boolean") n = "b";
            else if (typeof t == "number") n = "n";
            else if (typeof t == "string") n = "s";
            else throw new Error("Unsupported value type");
            let o = `${n}${t}`;
            localStorage.setItem(e, o);
          }));
        function getCurrentLocation() {
          var e = $(".heading:first h2 span"),
            t =
              e.length > 0
                ? e[0].getAttribute("class")
                : $(".heading:first h2").html();
          return t;
        }
        function getRealDoc() {
          var e = top.document.getElementById("game-frame");
          return e ? e.contentWindow.document : top.document;
        }
        function renderEatDopsButton() {
          let e = Adoc.getElementById("dopings-accordion");
          if (
            !Adoc.getElementById("eat-button") &&
            getCurrentLocation() === "pers" &&
            e
          ) {
            let t = document.createElement("div");
            (t.className = "button"),
              (t.id = "eat-button"),
              (t.innerHTML = `
        <span class="f">
          <i class="rl"></i>
          <i class="bl"></i>
          <i class="brc"></i>
          <div id="aicheck" class="c">\u041E\u0431\u043E\u0436\u0440\u0430\u0442\u044C\u0441\u044F</div>
        </span>
      `),
              $('div[htab="dopings"]').before(t),
              t.addEventListener("click", selectDops, !1),
              setTimeout(() => {
                eatDops();
              }, 1e3);
          }
        }
        function selectDops() {
          if (
            getCurrentLocation() == "pers" &&
            Adoc.getElementById("dopings-accordion")
          ) {
            var e = document.createElement("DIV");
            e.setAttribute(
              "style",
              "display: block; top: 300px; width: 468px;"
            ),
              e.setAttribute("class", "alert  alert1"),
              (e.id = "alert-main");
            var t = document.createElement("DIV");
            t.setAttribute("class", "padding"), e.appendChild(t);
            var n = document.createElement("H2");
            (n.innerHTML =
              "\u0412\u044B\u0431\u0440\u0430\u0442\u044C \u0434\u043E\u043F\u044B"),
              t.appendChild(n);
            var o = document.createElement("DIV");
            o.setAttribute("class", "data");
            var r = document.createElement("DIV");
            o.appendChild(r), t.appendChild(o);
            for (
              var a = Adoc.getElementById("dopings-accordion").cloneNode(!0),
                s = a.getElementsByClassName("object-thumb");
              s.length > 0;

            ) {
              var c = document.createElement("DIV");
              c.setAttribute(
                "style",
                "margin: 4px 1px 2px 2px;height: 72px; width: 72px;float:left;"
              ),
                c.setAttribute("name", "backGroundDiv");
              var p = s[0].getElementsByClassName("action")[0],
                l = s[0]
                  .getElementsByClassName("padding")[0]
                  .getElementsByTagName("img")[0];
              if (p) {
                if (p.className == "action disabled")
                  c.style.backgroundColor = "red";
                else {
                  var d =
                    "$.get('/player/json/" +
                    p.getAttribute("data-action") +
                    "/" +
                    l.getAttribute("data-id") +
                    "/', function(){moswar.showPopup('\u0413\u043E\u0442\u043E\u0432\u043E',m.items[" +
                    l.getAttribute("data-id") +
                    "].info.title, 2000);GM_setValue('listDopsN', Number(GM_getValue('listDopsN', ''))-1);if(Number(GM_getValue('listDopsN', ''))<1) {AngryAjax.goToUrl('/player/');}})";
                  c.setAttribute("rel", d),
                    c.addEventListener(
                      "click",
                      function () {
                        onClickBackGroundDiv(this);
                      },
                      !1
                    );
                }
                s[0].getElementsByClassName("padding")[0].removeChild(p);
              }
              s[0].setAttribute(
                "style",
                "margin: 2px 2px 2px 2px;height: 68px;"
              ),
                c.appendChild(s[0]),
                r.appendChild(c);
            }
            var p = document.createElement("DIV");
            p.setAttribute("class", "actions"),
              p.setAttribute("style", "clear: both;");
            var g = document.createElement("DIV");
            g.setAttribute("class", "button"),
              (g.innerHTML =
                '<span class="f"><i class="rl"></i><i class="bl"></i><i class="brc"></i><div class="c">\u041E\u041A</div></span>');
            var f = document.createElement("DIV");
            f.setAttribute("class", "button"),
              (f.innerHTML =
                '<span class="f"><i class="rl"></i><i class="bl"></i><i class="brc"></i><div class="c">\u041E\u0442\u043C\u0435\u043D\u0430</div></span>'),
              p.appendChild(g),
              p.appendChild(f),
              o.appendChild(p),
              Adoc.body.appendChild(e),
              f.addEventListener(
                "click",
                function () {
                  Adoc.body.removeChild(Adoc.getElementById("alert-main"));
                },
                !1
              ),
              g.addEventListener("click", createListDops, !1);
          }
        }
        function createListDops() {
          for (
            var e = Adoc.getElementsByName("backGroundDiv"), t = "", n = 0;
            n < e.length;
            n++
          )
            e[n].style.backgroundColor == "green" &&
              (t += e[n].getAttribute("rel") + "#|#");
          (t = t.substring(0, t.length - 3)),
            GM_setValue("listDops", t),
            GM_setValue("listDopsN", t.split("#|#").length),
            Adoc.body.removeChild(Adoc.getElementById("alert-main")),
            eatDops();
        }
        function onClickBackGroundDiv(e) {
          e.style.backgroundColor =
            e.style.backgroundColor == "green" ? "transparent" : "green";
        }
        function eatDops() {
          var listDops = GM_getValue("listDops", "");
          if (listDops) {
            var codeBlocks = listDops.split("#|#"),
              codeBlock = codeBlocks[0],
              cl = codeBlocks.length;
            eval(codeBlock),
              codeBlocks.shift(),
              codeBlocks[0]
                ? (GM_setValue("listDops", codeBlocks.join("#|#")),
                  setTimeout(function () {
                    eatDops();
                  }, 1e3))
                : GM_setValue("listDops", "");
          }
        }
        var Adoc = getRealDoc();
        renderEatDopsButton();
      };
    function ve() {
      function e(n) {
        let r = /^(\d\d).(\d\d).(\d{4}) (\d\d):(\d\d)$/.exec(n);
        if (r) {
          let [a, s, c, l, d, p] = r;
          return new Date(Date.UTC(l, c - 1, s, d - 3, p, 59));
        }
        return null;
      }
      function t() {
        let n = 0,
          o = 0,
          r = async (a) => {
            let s = $(".help").find(`.brown:contains("${a}")`);
            if (s.length > 0) {
              let c = s.html().split("\u0434\u043E ")[1];
              c && (localStorage.candyExpiration = c.split(" \u2014")[0]);
            }
          };
        if (
          (r(
            "\u041A\u043E\u043D\u0444\u0435\u0442\u0430 \xAB\u0423\u043C\u043D\u0430\u044F\xBB"
          ),
          r(
            "\u041A\u043E\u043D\u0444\u0435\u0442\u0430 \xAB\u0413\u043B\u0443\u043F\u0430\u044F\xBB"
          ),
          localStorage.candyExpiration)
        ) {
          let a = Number($("#servertime").attr("rel")),
            s = e(localStorage.candyExpiration);
          s && ((o = Math.round(s.getTime() / 1e3)), (n = o - a));
        }
        n < 0 && (n = 0),
          !$("#candyTimer")[0] &&
            n > 0 &&
            ($("#personal")
              .prepend(`<span id="candyTimer" style="position:absolute;top: -11px;left: 46px;padding: 2px;background-color:rgb(255, 227, 179);border-radius: 8px;border-bottom-right-radius: 0px;border-bottom-left-radius: 0px;border: 2px solid rgb(240 114 53);">
          <span style="display: flex; gap: 2px;" class="expa"><i></i><b id="countdownTimer" timer="10" endtime="${o}"></b></span>
        </span>`),
            countdown("#countdownTimer", 0, !1, async function () {
              await Ae();
            }),
            countdown("#countdownTimer", 0));
      }
      t();
    }
    function Gt() {
      (typeof window.localStorage.OptionsVar > "u" ||
        window.localStorage.OptionsVar == null) &&
        (window.localStorage.OptionsVar = JSON.stringify({ f_pickabil: "u" }));
      var e = JSON.parse(window.localStorage.OptionsVar);
      if (location.pathname.search(/^\/fight/) !== -1) {
        let o = function () {
            let c = JSON.parse(window.sessionStorage.fightLog),
              l = parseInt($(".block-rounded").find(".current").text(), 10);
            e.f_hidedead && $(".list-users").find(".dead").remove();
            for (let d in c) {
              if (
                d ===
                "\u0418\u0437\u0431\u0440\u0430\u043D\u043D\u044B\u0439[??]"
              ) {
                $(".log")
                  .find(".log-panel")
                  .append(`<div class="fight-log">${c[d].Turns}</div>`);
                continue;
              }
              let p = "",
                g = "";
              for (let f in ee)
                if (f in c[d]) {
                  let y = c[d][f],
                    v = 0;
                  f === "Hamsters"
                    ? (v = y.Turns)
                    : ((v = y.Turns - (l - y.Step)),
                      (v = v > 0 && v <= y.Turns ? v : 0)),
                    v > 0 &&
                      ((p += ee[f].image),
                      v > 1 && (p += `<small>${v}</small>`)),
                    "cnt" in y &&
                      (g += `
                <div style="display: inline-block; margin: 6px 0;">
                  ${ee[f].image}
                  <small style="margin-top: -3px; display: block; position: absolute;">
                    #${y.cnt}
                  </small>
                </div>`);
                }
              if (p || g) {
                let f = $("#fightGroupForm")
                  .find(`.user:contains("${d}")`)
                  .first();
                p && f.addClass("fight-log").prepend(`${p}<br>`),
                  g &&
                    f.parent().append(`
                <br>
                <div class="fight-log cnt" style="position: absolute; margin-top: -10px;">
                  ${g}
                </div>
                <div style="height: 20px;"></div>
              `);
              }
            }
          },
          r = function () {
            let c = location.href.split("/")[2],
              l = parseInt($(".block-rounded").find(".current").text(), 10),
              d = window.sessionStorage;
            (c !== d.FightId || !d.fightLog || d.fightLog === "undefined") &&
              ((d.FightId = c), (d.fightLog = JSON.stringify({})));
            var p = JSON.parse(window.sessionStorage.fightLog),
              g = $(".block-rounded").find(".current").text(),
              f = "",
              y = "";
            if (
              $(".group")
                .text()
                .search(/Избранный/) !== -1
            ) {
              var v =
                "\u0418\u0437\u0431\u0440\u0430\u043D\u043D\u044B\u0439\xA0[??]";
              p["\u0418\u0437\u0431\u0440\u0430\u043D\u043D\u044B\u0439[??]"] =
                { Turns: "", Step: g };
            }
            if (
              $(".group")
                .text()
                .includes(
                  "\u0418\u0437\u0431\u0440\u0430\u043D\u043D\u044B\u0439"
                )
            ) {
              let b =
                "\u0418\u0437\u0431\u0440\u0430\u043D\u043D\u044B\u0439\xA0[??]";
              p[b] = { Turns: "", Step: l };
            }
            function q(b, x, _, L, S) {
              b = b.match(/(.{1,20})\s(\[.+?\])/);
              let w = b ? `${b[1]}${b[2]}` : null;
              if (!w) return;
              if (
                w ===
                  "\u0418\u0437\u0431\u0440\u0430\u043D\u043D\u044B\u0439[??]" &&
                L !== "-1"
              ) {
                p[w].Turns += S === "#" ? S : `<br>${S}`;
                return;
              }
              (p[w] = p[w] || {}), (p[w][x] = p[w][x] || {});
              let F = p[w][x];
              if (S === "#") {
                F.cnt = "#";
                return;
              }
              if (x === "Hamshams") {
                (p[w].Hamsters = p[w].Hamsters || { Turns: "0" }),
                  (p[w].Hamsters.Turns =
                    parseInt(p[w].Hamsters.Turns, 10) + parseInt(L, 10));
                return;
              }
              (F.Step = _),
                (F.Turns = L),
                ee[x].cnt &&
                  ((F.cnt = F.cnt ? F.cnt + 1 : 1),
                  (F.Steps = F.Steps || []),
                  F.Steps.includes(_) || F.Steps.push(_));
            }
            function C(b, x, _) {
              let L = [
                  "Hamsters",
                  "Snake",
                  "superhit6",
                  "MadTrump",
                  "totem",
                  "Knockout",
                ],
                S,
                w = null;
              switch (x) {
                case "f":
                  S = $(b)
                    .find('[class^="name-"]')
                    .first()
                    .text()
                    .match(/(.+?\[.+?\])/);
                  break;
                case "l":
                  S = $(b)
                    .find('[class^="name-"]')
                    .last()
                    .text()
                    .match(/(.+?\[.+?\])/);
                  break;
                case "et":
                  for (w = $(b).next(); !w.is(".easytarget"); ) w = w.next();
                  S = C(w, "f", _);
                  break;
                case "h":
                case "hh":
                  (w = X(b)),
                    w
                      .text()
                      .includes(
                        "\u043E\u0442\u043F\u0440\u0443\u0436\u0438\u043D\u0438\u0432\u0430\u0435\u0442 \u0443\u0434\u0430\u0440"
                      )
                      ? (S = C(w, x === "h" ? "f" : "l", _))
                      : (S = C(w, x === "h" ? "l" : "f", _));
                  break;
                default:
                  break;
              }
              return (
                S &&
                  S[1] === v &&
                  L.includes(_) &&
                  (y = `<small>${
                    w
                      .text()
                      .replace(/\s{2,}/g, " ")
                      .match(/^\d?([\s\S]+?\][\s\S]+?\])/)[1]
                  }</small>`),
                S
              );
            }
            function X(b) {
              let x = $(b).prev();
              for (;;) {
                let _ = x.text();
                if (
                  _.match(/\[.+?\]/g)?.length > 1 &&
                  !_.match(/змея|Тесла|дракон|Ночной страж/)
                )
                  break;
                x = x.prev();
              }
              return x;
            }
            let ce = $("#fightGroupForm").find(".fight-log");
            for (let b in ee) {
              let { fstr: x, cnt: _, pn: L, turns: S } = ee[b];
              x &&
                ce.find(x).each(function () {
                  let w = C(this, L, b);
                  w || (w = C(this, L === "l" ? "f" : "l", b)),
                    w &&
                      q(
                        w[1],
                        b,
                        l,
                        S ||
                          $(this)
                            .text()
                            .match(/\s(\d)\s/)[1],
                        y || ""
                      );
                });
            }
            ce
              .find('.text:contains("\u0411\u0430\u0439\u043A ")')
              .each(function () {
                let b = $(this)
                  .text()
                  .match(/Байк\s.+?оглушает.+?\[.+?\]/g);
                b &&
                  b.forEach((x) => {
                    let _ = x.match(/оглушает\s(.+?\[.+?\])/)[1],
                      L = _ === v ? `<small>${x}</small>` : "";
                    q(_, "Bike", l, "1", L);
                  });
              }),
              (d.fightLog = JSON.stringify(p));
          },
          a = function (c) {
            document.getElementById("sign_kick") == null &&
              (document.getElementById("useabl-" + c).click(),
              e.f_autokick &&
                ($("#fightAction").find("button").click(),
                $("#useabl-" + c)
                  .parents("label")
                  .find("img")
                  .attr("style", "filter:contrast(2.0)"),
                $("#f_autokick").prop("checked", !1),
                (e.f_autokick = 0),
                (window.localStorage.OptionsVar = JSON.stringify(e))),
              $(".log-panel").attr("id", "sign_kick"));
          },
          s = function () {
            if ($("#sign_ufl").length != 1) {
              if (
                (r(),
                o(),
                $(".fight-log")
                  .find(
                    '[class*="icon"]:not(.icon-bang-poison):not(.icon-antigranata2):not(.question-icon):not(.icon-rocket-1):not(.icon-rocket-2):not(.icon-cheese):not(.icon-helmet):not(.icon-bear):not(.icon-antigranata):not(.icon-forcejoin):not(.icon-heal):not(.antimrr):not(.serial):not(.icon-bang):not(.icon-superhit):not(.icon-reflect):not(.icon-chance):not(.icon-dodge):not(.icon-secondhit):not(.icon-thirdhit):not(.icon-katyusha):not(.icon-weakening-after-madness):not(.icon-foggranade)'
                  )
                  .each(function () {
                    var q = $(this)
                      .next()
                      .text()
                      .match(/(.*).\[/);
                    if (q !== null) {
                      var C = $(".group")
                        .find('li .user:contains("' + q[1] + '")')
                        .first();
                      $(C).is(".fight-log")
                        ? $(C).children("br").first().before($(this).clone())
                        : $(C)
                            .addClass("fight-log")
                            .prepend("<br>")
                            .prepend($(this).clone());
                    }
                  }),
                e.f_topmylog)
              ) {
                var c = $("ul.fight-log").find(".text");
                $('<div style="border:blue 1px solid;"></div>')
                  .prepend(c.find("p.attack_i, p.attack_me").clone())
                  .prependTo(c);
              }
              if (!$(".group2 i").is(".npc")) {
                var l = $(".list-users--right"),
                  d = l.find("li.alive");
                e.f_topmig &&
                  l
                    .prepend(
                      d.filter(
                        ':contains("\u041C\u0438\u0433\u0440\u0430\u043D\u0442 ")'
                      )
                    )
                    .prepend(
                      d.filter(':contains("\u041C\u0435\u0441\u044C\u0435 ")')
                    ),
                  e.f_topmadness && l.prepend(d.has(".deaf")),
                  e.f_bottomomon &&
                    (l.find("li.dead").length == 0
                      ? l.append(
                          d.filter(
                            ':contains("\u041E\u043C\u043E\u043D\u043E\u0432\u0435\u0446 ")'
                          )
                        )
                      : l
                          .find("li.dead")
                          .first()
                          .before(
                            d.filter(
                              ':contains("\u041E\u043C\u043E\u043D\u043E\u0432\u0435\u0446 ")'
                            )
                          ));
              }
              var p = $("#fightGroupForm"),
                g = $("#fightAction"),
                f = p.find(".pagescroll").clone();
              if (!$(".block-rounded .cleanup-logs-btn").length) {
                var y = T({
                  text: "\u{1F9F9} \u{1F9FD}",
                  onClick: () => Bt(),
                  title:
                    "\u041F\u043E\u0447\u0438\u0441\u0442\u0438\u0442\u044C \u043B\u043E\u0433\u0438 \u043E\u0442 \u041D\u041F\u0421",
                });
                $(y).addClass("cleanup-logs-btn").css({ margin: "2px 6px" });
                var v = T({
                  text: "\u23E9",
                  onClick: async () => await P(),
                  title:
                    "\u041F\u0440\u043E\u043F\u0443\u0441\u0442\u0438\u0442\u044C \u041D\u041F\u0421 \u0431\u043E\u0439",
                });
                $(v).addClass("skip-npc-fight-btn").css({ margin: "2px 6px" }),
                  f.children().first().append(y),
                  f.children().first().append(v);
              }
              p.prepend(f),
                $(".superhit-wrapper").length !== 0 &&
                  $(".superhit-wrapper").css("zoom", "0.8"),
                g.append(
                  '<i id="fight-action-reload" class="icon reload-icon" title="\u0418\u0437\u043C\u0435\u043D\u0438\u0442\u044C \u0445\u043E\u0434"></i>'
                ),
                $("#fight-action-reload").on("click", function () {
                  g
                    .show()
                    .find("button")
                    .show()
                    .removeClass("disabled")
                    .prop("disabled", !1),
                    g.find(".waiting").hide();
                }),
                $("#main")
                  .find("span.boj")
                  .on("click", function () {
                    AngryAjax.goToUrl(
                      location.pathname.replace(/(\/fight\/\d+?\/)\d+?\//, "$1")
                    );
                  }),
                p.find("table").attr("id", "sign_ufl");
            }
          };
        var t = ["148", "-1", "-65", "59", "155", "146"];
        if (
          !$(".group2 i").is(".npc") &&
          ($(".group1 i").is(".arrived") ||
            $(".group1 img").is('[class^="team-"]')) &&
          !$("h3").is(".welcome-groupfight-flag") &&
          $("#fightGroupForm").find("ul.fight-log > li > h4").text() ==
            "\u041D\u0430\u0447\u0430\u043B\u043E" &&
          $("#fightAction").find("button").is(":visible")
        ) {
          switch (e.f_pickabil) {
            case "u":
              document.getElementById("useabl--1") !== null && a("-1"),
                document.getElementById("useabl--65") !== null && a("-65"),
                document.getElementById("useabl-148") !== null && a("148");
              break;
            case "o":
              document.getElementById("useabl-59") !== null && a("59"),
                document.getElementById("useabl-146") !== null && a("146");
              break;
            case "a":
              document.getElementById("useabl-155") !== null && a("155");
              break;
          }
          if (document.getElementById("sign_kick") == null) {
            for (var n = 0; n < t.length; n++)
              if (document.getElementById("useabl-" + t[n]) !== null) {
                a(t[n]);
                break;
              }
          }
        }
        s(), $(".log-panel").prepend($(".fight-slots-actions"));
      }
    }
    async function Me() {
      return new Promise((e) => {
        AngryAjax.goToUrl("/alley/"),
          $(document).one("ajaxStop", () => {
            let t = location.pathname;
            e(/\/fight\/(?!.*\/alley\/)/.test(t));
          });
      });
    }
    function Je() {
      CasinoKubovich.rotate = function () {
        if (((CasinoKubovich.rotateInterval = null), !CasinoKubovich.mayRotate))
          return !1;
        CasinoKubovich.mayRotate = !1;
        var e = parseInt($("#fishki-balance-num").html().replace(",", "")),
          t = parseInt($("#push .fishki").text());
        if (!isNaN(t) && t > e) {
          CasinoKubovich.errorChip();
          return;
        }
        (CasinoKubovich.endPosition = null), (CasinoKubovich.result = null);
        var n = "";
        $("div.reel-yellow").length ? (n = "yellow") : (n = "black"),
          $.post(
            "/casino/kubovich/",
            { action: n },
            function (o) {
              if (((CasinoKubovich.result = o), CasinoKubovich.result))
                if (CasinoKubovich.result.success)
                  CasinoKubovich.showMessage(CasinoKubovich.result.text);
                else if (!CasinoKubovich.result.ready)
                  clearInterval(CasinoKubovich.rotateInterval),
                    (CasinoKubovich.rotateInterval = null),
                    (CasinoKubovich.mayRotate = !0),
                    $("#prizes").empty(),
                    $("#reel-turning").attr("class", ""),
                    $("#push .cost").html(" - \u0441\u043A\u043E\u0440\u043E"),
                    $("#push").addClass("disabled"),
                    $("#push-ellow").addClass("disabled"),
                    $("#steps tr.my").removeClass("my"),
                    $("#kubovich-smile").show(),
                    CasinoKubovich.showError(
                      "\u041A \u0441\u043E\u0436\u0430\u043B\u0435\u043D\u0438\u044E \u0432 \u0434\u0430\u043D\u043D\u044B\u0439 \u043C\u043E\u043C\u0435\u043D\u0442 \u041A\u0443\u0431\u043E\u0432\u0438\u0447 \u043E\u0442\u0434\u044B\u0445\u0430\u0435\u0442, \u043F\u0440\u0438\u0445\u043E\u0434\u0438\u0442\u0435 \u043F\u043E\u0437\u0436\u0435."
                    );
                else if (CasinoKubovich.result.reload) {
                  var r = !1;
                  $("div.reel-yellow").length && (r = !0),
                    CasinoKubovich.loadData(r);
                } else CasinoKubovich.errorChip();
              if (CasinoKubovich.result.wallet) {
                var a = {};
                (a.money = CasinoKubovich.result.wallet.money),
                  (a.ore = CasinoKubovich.result.wallet.ore),
                  (a.honey = CasinoKubovich.result.wallet.honey),
                  updateWallet(a);
              }
              (CasinoKubovich.rotateInterval = null),
                (CasinoKubovich.mayRotate = !0);
              var s = 0,
                c = 0;
              $("#kubovich-message button").unbind("click"),
                $("#kubovich-message button").bind("click", function () {
                  $("#kubovich-message").hide(),
                    $("#kubovich-message .data .text").html("");
                }),
                CasinoKubovich.nextStep();
            },
            "json"
          );
      };
    }
    function zt() {
      myphone.appShowHide = function (e, t) {
        if (t == "hide") e.attr("style", "display: none");
        else if (t == "show") {
          var n = e.attr("id");
          e.css({ opacity: 0, display: "block" })
            .css("transform", "scale(0.5)")
            .animate(
              { opacity: 1 },
              {
                duration: 1,
                easing: "easeInOutQuint",
                step: function (o, r) {
                  e.css("-webkit-transform", "scale(" + o + ")"),
                    e.css("-moz-transform", "scale(" + o + ")"),
                    e.css("-ms-transform", "scale(" + o + ")"),
                    e.css("transform", "scale(" + o + ")");
                },
                complete: function () {
                  switch (($("#amulet-reward_buffs").fadeOut("slow"), n)) {
                    case "app-trade":
                      myphone.getTradeContract();
                      break;
                    case "app-trade2":
                      myphone.getTradeItem();
                      break;
                    case "app-messages":
                      myphone.getFightList();
                      break;
                    case "app-mfphone":
                      $("button", e)
                        .unbind("click")
                        .bind("click", function () {
                          AngryAjax.goToUrl(
                            "/phone/call/mf-item/" + myphone.currentPhone + "/"
                          );
                        });
                      break;
                  }
                  console.log(
                    "\u041A\u043E\u043B\u0431\u044D\u043A \u043F\u043E\u044F\u0432\u043B\u0435\u043D\u0438\u044F \u043E\u0431\u044A\u0435\u043A\u0442\u0430"
                  ),
                    e.hasClass("scrollable") &&
                      !e.hasClass("jspScrollable") &&
                      (console.log(
                        "\u0418\u043D\u0438\u0446\u0438\u0430\u0446\u0438\u044F \u0441\u043A\u0440\u043E\u043B\u043B\u0431\u0430\u0440\u043E\u0432"
                      ),
                      e.jScrollPane());
                },
              }
            );
        }
      };
    }
    function Ye() {
      (NeftLenin.attack = function () {
        $.post(
          "/neftlenin/",
          { ajax: 1, action: "startAction" },
          function (e) {
            e.result
              ? AngryAjax.reload()
              : (e.return_url && AngryAjax.goToUrl(e.return_url),
                e.error &&
                  showAlert(m.lang.LANG_MAIN_105, e.error, !0, "", ".welcome"));
          },
          "json"
        );
      }),
        (NeftLenin.escape = function () {
          $.post(
            "/neftlenin/",
            { ajax: 1, action: "escape" },
            function (e) {
              if (e.result) {
                var t = NeftLenin.getAlertForStep();
                t
                  .find(".progress-wrapper")
                  .css({ opacity: 1 })
                  .animate(
                    { opacity: 0 },
                    {
                      duration: 1,
                      complete: function () {
                        t.find(".awards").html(e.data),
                          $(this).animate({ opacity: 1 }, 1);
                      },
                    }
                  ),
                  NeftLenin.init(e),
                  $(".enemy-place").hide();
              } else
                e.return_url && AngryAjax.goToUrl(e.return_url),
                  e.error &&
                    showAlert(
                      m.lang.LANG_MAIN_105,
                      e.error,
                      !0,
                      "",
                      ".welcome"
                    );
            },
            "json"
          );
        }),
        (NeftLenin.reset = function (e) {
          $(".pipeline-actions .button").hasClass("disabled") ||
            $.post(
              "/neftlenin/",
              { ajax: 1, action: "reset", type: e },
              function (t) {
                if (
                  ($(".pipeline-actions .button").removeClass("disabled"),
                  t.result)
                ) {
                  NeftLenin.init(t);
                  var n = NeftLenin.getAlertForStep();
                  n.css("display") == "block" &&
                    (n.find(".awards").html(t.data), n.fadeIn("slow")),
                    t.honey &&
                      ($(".med-block span").text(intToKM(t.honey)),
                      $(".med-block").attr(
                        "title",
                        "\u041C\u0435\u0434\u0430: " + t.honey
                      ));
                } else
                  t.return_url && AngryAjax.goToUrl(t.return_url),
                    t.error &&
                      showAlert(
                        m.lang.LANG_MAIN_105,
                        t.error,
                        !0,
                        "",
                        ".welcome"
                      );
                NeftLenin.fixAlertPosition(n);
              },
              "json"
            );
        }),
        (NeftLenin.viewPreMission = NeftLenin.viewPreMission2);
    }
    function Ze() {
      (DungeonViewer.tryToGoToRoom = function (e) {
        if ($("#preview-map").hasClass("data-prevent-click")) {
          $("#preview-map").removeClass("data-prevent-click");
          return;
        }
        DungeonViewer.activePlayerMoving ||
          (Dungeon.isCanGoToRoom(e) &&
            Dungeon.goToRoom(e, function (t) {
              DungeonViewer.movePlayerToRoom(0, e, t);
            }));
      }),
        (Dungeon.goToRoom = function (e, t) {
          Dungeon.activeRequest ||
            ((Dungeon.activeRequest = !0),
            typeof e != "number" && (e = e.replace("room-", "")),
            postUrl(
              "/dungeon/gotoroom/",
              { action: "gotoroom", room: e },
              "post",
              function (n) {
                (Dungeon.activeRequest = !1),
                  DungeonViewer.initCooldown(n.cooldown),
                  (n.result || n.return_url) &&
                    AngryAjax.goToUrl(AngryAjax.getCurrentUrl());
              }
            ));
        });
    }
    function eo() {
      if (!$("#modify-many-container").length)
        try {
          $(".tattoo").css("height", "1000px"),
            $(".tattoo-slider").css("height", "700px"),
            $(".tattoo-slider-slides").css("height", "100%"),
            $(".tattoo-slider-slide__container").css("height", "100%");
          let e = U(
            '<div id="modify-many-container" style="display: flex; gap: 10px;"></div>'
          );
          [4, 8, 12].forEach((t) => {
            let n = T({
              text: `\u262F\uFE0F x${t}`,
              onClick: async () => await ae(t),
              title: `\u041F\u043E\u043F\u0440\u043E\u0431\u043E\u0432\u0430\u0442\u044C \u0441\u0430\u043C\u043E\u043C\u0443 \u0445${t} \u0440\u0430\u0437`,
            });
            e.appendChild(n);
          }),
            J({ action: async () => await ae(1), min: 1, max: 100 }),
            $(".tattoo-draft-color-actions").append(e),
            $(".tattoo-draft-color-actions").append(
              J({
                action: async () => await ae(1),
                label:
                  "\u041F\u043E\u043F\u0440\u043E\u0431\u043E\u0432\u0430\u0442\u044C \u0441\u0430\u043C\u043E\u043C\u0443",
                min: 1,
                max: 100,
              })
            );
        } catch {
          console.log("could not redraw tattoo");
        }
    }
    function to() {
      let e = [
        "\u043F\u0435\u043B\u044C\u043C\u0435\u043D\u044C",
        "\u041A\u0443\u0431\u0438\u043A\u0438 \u041C\u043E\u0441\u043A\u043E\u0432\u043E\u043F\u043E\u043B\u0438\u0438",
        "\u042D\u043B\u0435\u043C\u0435\u043D\u0442 \u0441\u043B\u0443\u0447\u0430\u0439\u043D\u043E\u0439 \u043A\u043E\u043B\u043B\u0435\u043A\u0446\u0438\u0438",
        "\u0425\u0440\u0443\u0441\u0442\u044F\u0449\u0438\u0435 \u0432\u0430\u0444\u043B\u0438",
        "\u043F\u043E\u0434\u0437\u0435\u043C\u043A\u0443",
        "\u041D\u0430\u0431\u043E\u0440 \u043A\u043B\u044E\u0447\u0435\u0439",
        "\u0420\u0430\u0441\u043F\u044B\u043B\u0438\u0442\u0435\u043B\u044C \u0434\u043B\u044F \u0434\u0443\u0445\u043E\u0432",
        "\u041E\u0433\u043D\u0435\u043D\u043D\u044B\u0435 \u041A\u043E\u043A\u0442\u0435\u0439\u043B\u0438",
      ];
      $(".tv-tower-news-tab-content").each(function () {
        let t = $(this),
          n = t.find(".tv-tower-news-article").toArray();
        n.sort((o, r) => {
          let a = $(o).find(".tv-tower-award").text().trim(),
            s = $(r).find(".tv-tower-award").text().trim(),
            c = e.some((d) => a.includes(d));
          return e.some((d) => s.includes(d)) - c;
        }),
          t.append(n);
      });
    }
    function Ht() {
      function e() {
        $("#welcome-rat button:nth-child(3)").replaceWith(
          $("#search_other_rat > div > div > div:nth-child(4)")
            .clone()
            .on("click", function () {
              $(document).one("ajaxStop", function () {
                e(), t();
              });
            })
        );
      }
      function t() {
        async function n() {
          await fetch(
            new URL(window.location.href).origin + "/metro/fight-rat/",
            {
              headers: {
                accept: "*/*",
                "content-type":
                  "application/x-www-form-urlencoded; charset=UTF-8",
                "sec-fetch-dest": "empty",
                "sec-fetch-mode": "cors",
                "sec-fetch-site": "same-origin",
                "x-requested-with": "XMLHttpRequest",
              },
              referrer: new URL(window.location.href).origin + "/metro/",
              referrerPolicy: "strict-origin-when-cross-origin",
              body: "__referrer=%2Fmetro%2F&return_url=%2Fmetro%2F",
              method: "POST",
              mode: "cors",
            }
          );
        }
        $('button[onclick="metroFightRat();"]')
          .removeAttr("onclick")
          .off("click")
          .on("click", async function () {
            await n(),
              $(document).one("ajaxStop", async function () {
                oo() && (await P());
              }),
              AngryAjax.goToUrl("/metro/");
          });
      }
      e(), t();
    }
    function no() {
      let e = [
          "/metro/",
          "/travel2/",
          "/neftlenin/from_battle",
          "/dungeon/inside/",
        ],
        t = $(".result a.f").attr("href");
      t &&
        e.includes(t) &&
        (console.log("redirecting to", t), A(), AngryAjax.goToUrl(t));
    }
    function oo() {
      if (location.pathname.match(/^(?!.*\/alley\/).*\/fight\//)) return !0;
    }
    function io() {
      $(".object-thumbs").css({
        height: "auto",
        maxHeight: "850px",
        overflowY: "scroll",
        scrollbarWidth: "none",
      });
    }
    function ro() {
      $(".home-collections-redrawn").length > 0 ||
        ($("#home-collections")
          .css({ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr" })
          .attr("class", "home-collections-redrawn"),
        $(".object-thumb").each(function () {
          $(this).css({ height: "auto" });
          let e = $(this).find("img").attr("title");
          /коллекция/i.test(e) && (e = e.replace(/коллекция/i, ""));
          let t = $("<span>")
            .text(e)
            .css({ "word-break": "break-all", "font-size": "smaller" });
          $(this).find("a").append(t);
        }));
    }
    function ao() {
      if ($(".bringup-mode-btn").length) return;
      $(".progress .num").html(function (n, o) {
        return o.replace(/Баллов набрано:\s*/, "");
      });
      let e = T({
          text: "\u{1F695}",
          title:
            "\u0411\u043E\u043C\u0431\u0438\u0442\u044C \u0431\u0435\u0441\u043F\u043B\u0430\u0442\u043D\u043E (\u043F\u043E\u043A\u0430 \u0432\u043A\u043B\u0430\u0434\u043A\u0430 \u043E\u0442\u043A\u0440\u044B\u0442\u0430)",
          className: "bringup-mode",
          onClick: async () => {
            if (window.BRINGUP_MODE) {
              showAlert(
                "\u0411\u043E\u043C\u0431\u0438\u043B\u0430 \u{1F695}",
                "\u0420\u0435\u0436\u0438\u043C \u0443\u0436\u0435 \u0430\u043A\u0442\u0438\u0432\u0435\u043D."
              );
              return;
            }
            let n = $(
              'form[action="/automobile/bringup/"] input[name="car"]'
            ).val();
            if (!n) {
              j({
                title: "\u0411\u043E\u043C\u0431\u0438\u043B\u0430 \u{1F695}",
                img: "/@/images/link/taxi.jpg",
                text: `
          \u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043D\u0430\u0439\u0442\u0438 ID \u0430\u0432\u0442\u043E\u043C\u043E\u0431\u0438\u043B\u044F.
          `,
              });
              return;
            }
            await H(n),
              (window.BRINGUP_MODE = !0),
              AngryAjax.reload(),
              j({
                title: "\u0411\u043E\u043C\u0431\u0438\u043B\u0430 \u{1F695}",
                img: "/@/images/link/taxi.jpg",
                text: `
        \u0420\u0435\u0436\u0438\u043C \u0431\u043E\u043C\u0431\u0438\u0442\u044C \u0431\u0435\u0441\u043F\u043B\u0430\u0442\u043D\u043E.
        <br>\u0427\u0442\u043E\u0431\u044B \u043E\u0442\u043A\u043B\u044E\u0447\u0438\u0442\u044C, \u043E\u0431\u043D\u043E\u0432\u0438\u0442\u0435 \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0443.<br>
        <i>(id \u0442\u0430\u0447\u043A\u0438: ${n})</i>.
        `,
              });
          },
        }),
        t = $(".auto-bombila .actions");
      t.find("form").css({ display: "inline-block" }), t.append(e);
    }
    function so() {
      window.jobShowTonusAlert = function () {
        $.get(
          "/job/tonus-buy-alert/",
          function (e) {
            e.error
              ? showAlert(moswar.lang.LANG_MAIN_105, e.error, !0)
              : $.get(
                  "/player/json/use/" + e.restore_tonus + "/",
                  function (t) {
                    console.log(t.restore_tonus),
                      typeof t.fullenergyin != "undefinded" &&
                        ((player.fullenergyin = 0),
                        $("div.tonus-overtip-increase").html(),
                        $(".plus-icon").eq(1).css("display", "")),
                      t.stats.energy &&
                        (setEnergy(t.stats.energy),
                        $(".plus-icon").eq(1).css("display", ""));
                  },
                  "json"
                );
          },
          "json"
        );
      };
    }
    function $e() {
      let e = location.pathname;
      if ((ve(), io(), so(), zt(), e.match(/\/alley\/fight\//)))
        console.log("Alley fight"), fightForward();
      else if (e.match(/^(?!.*\/alley\/).*\/fight\//))
        console.log("Group fight"), Gt(), no();
      else if (e.includes("/player/")) xe();
      else if (e === "/automobile/ride/") Ge();
      else if (e === "/tattoo/") eo();
      else if (e === "/square/tvtower/") to();
      else if (e === "/metrowar/clan/") {
        let t = $(".clan-members > ul");
        $(".clan-members > ul li")
          .sort((n, o) => {
            let r = parseInt($(n).find(".cool-1").text().trim(), 10);
            return parseInt($(o).find(".cool-1").text().trim(), 10) - r;
          })
          .appendTo(t);
      } else if (e === "/home/relic/")
        $("#relic-reinforced-list").css({
          marginBottom: "0px",
          scrollbarWidth: "none",
        }),
          $(".relic-reinforced-wnd").css({ height: "auto" }),
          $(".relic-reinforced-wnd-list").css({ height: "100%" });
      else if (e === "/travel2/") Mt();
      else if (e === "/metro/")
        Ht(),
          $(
            "#action-rat-fight > div.button-big.button, #timer-rat-fight > div:contains('\u041F\u0440\u043E\u043A\u0430\u0442\u0438\u0442\u044C\u0441\u044F')"
          ).on("click", function () {
            $(document).one("ajaxStop", Ht);
          });
      else if (e === "/petarena/") Et();
      else if (e === "/home/") ro();
      else if (e === "/camp/gypsy/") {
        let t = $(".game-types td:first");
        if (
          ($(".multi-play-gypsy").length ||
            t.append(
              J({
                label:
                  "\u041C\u043D\u0435 \u043F\u043E\u0432\u0435\u0437\u0435\u0442",
                action: async () => await me(),
                className: "multi-play-gypsy",
              })
            ),
          $(".multi-play-gypsy-flowers").length)
        )
          return;
        let n = $(".game-types-col").first();
        console.log(n),
          n.append(
            J({
              label:
                "\u041C\u043D\u0435 \u043F\u043E\u0432\u0435\u0437\u0435\u0442",
              action: async () => await me(),
              className: "multi-play-gypsy-flowers",
            })
          );
      } else if (e === "/casino/blackjack/") {
        if ($(".blackjack-multi").length) return;
        let t = J({
          label: "\u0418\u0433\u0440\u0430\u0442\u044C \u0437\u0430 10",
          action: async () => await wt(),
          className: "blackjack-multi",
        });
        $(".actions.bets").append(t);
      } else if (e === "/arbat/") ao();
      else if (e.includes("clan")) {
        let t = $('<span class="cool-1"><i></i></span>').css({
          cursor: "pointer",
        });
        t.on("click", $t),
          t.insertAfter(`a[onclick="$('#players').toggle();"]`);
      }
    }
    var ee = {
      Madness: {
        turns: "2",
        cnt: "",
        pn: "l",
        fstr: 'p:contains("\u0431\u0435\u0448\u0435\u043D\u0441\u0442\u0432\u043E \u043D\u0430 2 \u0445\u043E\u0434\u0430")',
        image:
          '<i class="icon-madness deaf" style="margin:1px; filter:contrast(2.0);"></i>',
      },
      MadTrump: {
        turns: "1",
        cnt: "",
        pn: "l",
        fstr: 'p:contains("\u043E\u0442\u043F\u0440\u0430\u0432\u043B\u044F\u0435\u0442 \u0432 \u0431\u0435\u0437\u0443\u043C\u0438\u0435")',
        image:
          '<i class="icon-madness deaf" style="margin:1px; filter:contrast(2.0);"></i>',
      },
      superhit6: {
        turns: "1",
        cnt: "",
        pn: "mf",
        fstr: 'p:contains("\u0432\u043F\u0430\u0434\u0430\u0435\u0442 \u0432 \u0431\u0435\u0437\u0443\u043C\u0438\u0435 \u043D\u0430 1 \u0445\u043E\u0434!"):not(:contains("\u0437\u043C\u0435\u044F"))',
        image: '<i class="icon-madness deaf"></i>',
      },
      Snake: {
        turns: "1",
        cnt: "",
        pn: "mf",
        fstr: 'p:contains("\u0432\u043F\u0430\u0434\u0430\u0435\u0442 \u0432 \u0431\u0435\u0437\u0443\u043C\u0438\u0435 \u043D\u0430 1 \u0445\u043E\u0434!"):contains("\u0437\u043C\u0435\u044F")',
        image:
          '<img class="icon deaf" src="/@/images/obj/pets/28-8.png" style="margin:1px;">',
      },
      Stun: {
        turns: "1",
        cnt: "",
        pn: "l",
        fstr: 'p:contains(" \u0443\u043C\u0438\u043B\u044C\u043D\u043E \u0441\u043C\u043E\u0442\u0440\u0438\u0442 \u043D\u0430")',
        image: '<span class="stun deaf"><i style="margin:1px;"></i></span>',
      },
      totem: {
        turns: "1",
        cnt: "",
        pn: "l",
        fstr: 'p:contains("\u0442\u043E\u0442\u0435\u043C\u0430 \u043E\u0433\u043B\u0443\u0448\u0430\u0435\u0442")',
        image: '<span class="stun deaf"><i style="margin:1px;"></i></span>',
      },
      Bear: {
        turns: "1",
        cnt: "",
        pn: "l",
        fstr: 'p:contains("\u0441\u043B\u0443\u0447\u0430\u0439\u043D\u043E \u043E\u0433\u043B\u0443\u0448\u0430\u0435\u0442"):not(:contains("\u041F\u0443\u0433\u0430\u043B\u043E"))',
        image:
          '<i class="icon icon-bear deaf" style="filter: contrast(10.0); margin:1px; zoom:0.8;"></i>',
      },
      Snowman: {
        turns: "1",
        cnt: "",
        pn: "l",
        fstr: 'p:contains("\u0441\u043B\u0443\u0447\u0430\u0439\u043D\u043E \u043E\u0433\u043B\u0443\u0448\u0430\u0435\u0442"):contains("\u041F\u0443\u0433\u0430\u043B\u043E")',
        image:
          '<img  class="icon deaf" src="/@/images/obj/beast_ability/ability11.png" style="filter:contrast(2.0);">',
      },
      Knockout: {
        turns: "1",
        cnt: "",
        pn: "l",
        fstr: 'p:contains("\u0432\u044B\u0437\u044B\u0432\u0430\u0435\u0442 \u043B\u0430\u0432\u0438\u043D\u0443")',
        image:
          '<i class="icon icon-set-perk-knockout deaf" style="margin:1px;"></i>',
      },
      Bike: {
        turns: "1",
        cnt: "",
        pn: "",
        fstr: "",
        image: '<i class="icon icon-bike deaf" style="margin:1px;"></i>',
      },
      Hamsters: {
        turns: "",
        cnt: "",
        pn: "h",
        fstr: 'p:contains("\u0436\u0435\u0432\u0430\u0442\u044C \u043F\u0440\u043E\u0432\u043E\u0434\u0430")',
        image:
          '<img  class="icon" src="/@/images/obj/pets/25-1.png" style="margin:1px; filter:contrast(2.0);">',
      },
      Hamshams: {
        turns: "-1",
        cnt: "",
        pn: "hh",
        fstr: 'p.hamster:contains("\u043F\u0440\u0438\u0446\u0435\u043B\u0438\u0432\u0430\u0435\u0442\u0441\u044F \u0438 \u043D\u0430\u043F\u0430\u0434\u0430\u0435\u0442")',
        image: "",
      },
      Robots_b: {
        turns: "4",
        cnt: "",
        pn: "l",
        fstr: 'p:contains("\u0441\u0438\u043B\u043E\u0432\u043E\u0439 \u0431\u0440\u043E\u043D\u0435\u0439")',
        image:
          '<img class="icon" src="/@/images/obj/pets/29-4.png" style="margin:1px; filter:contrast(10.0);">',
      },
      Robots_o: {
        turns: "4",
        cnt: "",
        pn: "l",
        fstr: 'p:contains("\u0430\u043A\u0442\u0438\u0432\u0438\u0440\u0443\u0435\u0442 \u043E\u0442\u0440\u0430\u0436\u0435\u043D\u0438\u0435")',
        image:
          '<img class="icon" src="/@/images/obj/pets/29-4.png" style="margin:1px; position:inherit; filter:hue-rotate(-90deg) opacity(60%);">',
      },
      Zimtime: {
        turns: "",
        cnt: "",
        pn: "f",
        fstr: 'p:contains("\u0437\u0438\u043C\u043D\u0435\u0435 \u0432\u0440\u0435\u043C\u044F")',
        image:
          '<span class="sovetabil3"><i class="icon" style="margin:1px;"></i></span>',
      },
      Tornados: {
        turns: "4",
        cnt: "",
        pn: "f",
        fstr: 'p:contains("\u0437\u0430\u0449\u0438\u0442\u0443 \u043E\u0442 \u0443\u0440\u043E\u043D\u0430 \u0438 \u0433\u0440\u0430\u043D\u0430\u0442 \u043D\u0430 70%")',
        image:
          '<img class="icon" src="/@/images/obj/superhits/superhit-10-3.png" style="margin:1px;">',
      },
      antigrnt: {
        turns: "4",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u0429\u0438\u0442"):not(:contains("\u0421\u0442\u0430\u043B\u044C\u043D\u043E\u0439"))',
        image:
          '<span class="icon icon-antigranata" style="margin:1px; zoom:0.9;"></span>',
      },
      antigrnt2: {
        turns: "2",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u0421\u0442\u0430\u043B\u044C\u043D\u043E\u0439 \u0449\u0438\u0442")',
        image:
          '<span class="icon icon-antigranata2" style="margin: 1px; zoom:0.9;"></span>',
      },
      helmet: {
        turns: "2",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u041F\u0440\u043E\u0431\u043A\u043E\u0432\u0430\u044F \u043A\u0430\u0441\u043A\u0430")',
        image: '<span class="icon icon-helmet" style="margin: 1px;"></span>',
      },
      helmet3: {
        turns: "3",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u041D\u043E\u0432\u043E\u0433\u043E\u0434\u043D\u0438\u0439 \u043D\u0430\u043F\u0438\u0442\u043E\u043A")',
        image:
          '<img class="icon" src="/@/images/obj/fight_item/weapon73.png" style="margin:1px;">',
      },
      reflect: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u041A\u043E\u0432\u0430\u0440\u043D\u0430\u044F \u043F\u0440\u0443\u0436\u0438\u043D\u0430")',
        image: '<span class="icon icon-reflect" style="margin: 1px;"></span>',
      },
      durian: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u0414\u0443\u0440\u0438\u0430\u043D \xAB\u0417\u0430\u043C\u043E\u0440\u0441\u043A\u0438\u0439\xBB"):not(:contains("\u043A\u0443\u0448\u0430\u0435\u0442"))',
        image:
          '<img class="icon" src="/@/images/obj/fight_item/weapon76.png" style="margin:1px;">',
      },
      kokos: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u041E\u0440\u0435\u0445 \xAB\u041A\u043E\u043A\u043E\u0441\u043E\u0432\u044B\u0439\xBB"):not(:contains("\u043A\u0443\u0448\u0430\u0435\u0442"))',
        image:
          '<img class="icon" src="/@/images/obj/fight_item/weapon74.png" style="margin:1px;">',
      },
      tikva: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u0422\u044B\u043A\u0432\u0430 \xAB\u041A\u043E\u043B\u0445\u043E\u0437\u043D\u0430\u044F\xBB"):not(:contains("\u043A\u0443\u0448\u0430\u0435\u0442"))',
        image:
          '<img class="icon" src="/@/images/obj/fight_item/weapon75.png" style="margin:1px;">',
      },
      granat: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u0413\u0440\u0430\u043D\u0430\u0442 \xAB\u041E\u0441\u043A\u043E\u043B\u043E\u0447\u043D\u044B\u0439\xBB"):not(:contains("\u043A\u0443\u0448\u0430\u0435\u0442"))',
        image:
          '<img class="icon" src="/@/images/obj/fight_item/weapon77.png" style="margin:1px;">',
      },
      rolls: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u0420\u043E\u043B\u043B\u044B")',
        image:
          '<img class="icon" src="/@/images/obj/drugs148.png" style="margin:1px;">',
      },
      vokker: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u0412\u043A\u0443\u0441\u043D\u044B\u0439 \u0432\u043E\u043A\u043A\u0435\u0440")',
        image:
          '<img class="icon" src="/@/images/obj/drugs179.png" style="margin:1px;">',
      },
      food87: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u0410\u043F\u0442\u0435\u0447\u043D\u044B\u0439 \u043D\u0430\u0431\u043E\u0440 \xAB\u041A\u0440\u0430\u0441\u043D\u044B\u0439\xBB")',
        image:
          '<img class="icon" src="/@/images/obj/fight_item/weapon87.png" style="margin:1px;">',
      },
      food86: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u0410\u043F\u0442\u0435\u0447\u043D\u044B\u0439 \u043D\u0430\u0431\u043E\u0440 \xAB\u041E\u0440\u0430\u043D\u0436\u0435\u0432\u044B\u0439\xBB")',
        image:
          '<img class="icon" src="/@/images/obj/fight_item/weapon86.png" style="margin:1px;">',
      },
      food79: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u041B\u0435\u0434\u0435\u043D\u0446\u044B \u0441 \u0438\u0433\u043E\u043B\u043A\u0430\u043C\u0438")',
        image:
          '<img class="icon" src="/@/images/obj/fight_item/weapon79.png" style="margin:1px;">',
      },
      food80: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u041D\u043E\u0432\u043E\u0433\u043E\u0434\u043D\u044F\u044F \u043A\u0430\u0440\u0430\u043C\u0435\u043B\u044C")',
        image:
          '<img class="icon" src="/@/images/obj/fight_item/weapon80.png" style="margin:1px;">',
      },
      cheese: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u0410\u0440\u043E\u043C\u0430\u0442\u043D\u044B\u043C \u0441\u044B\u0440\u043E\u043C")',
        image:
          '<span class="icon icon-cheese" style="margin: 1px; zoom:0.9;"></span>',
      },
      migrant: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u0422\u0440\u0443\u0434\u043E\u0432\u043E\u0439 \u043A\u043D\u0438\u0436\u043A\u043E\u0439")',
        image:
          '<img class="icon" src="/@/images/obj/fight_item/migrant.png" style="margin:1px;">',
      },
      lenin: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u043F\u0440\u0438\u0437\u044B\u0432\u0430\u0435\u0442 \u0412\u043E\u0436\u0434\u044F")',
        image:
          '<img class="icon" src="/@/images/obj/neftlenin_head.png" style="margin:1px;">',
      },
      grena82: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u0413\u0440\u0430\u043D\u0430\u0442\u0430 \xAB\u041F\u043E\u0440\u0430\u0437\u0438\u0442\u0435\u043B\u044C\u043D\u0430\u044F\xBB")',
        image:
          '<img class="icon" src="/@/images/obj/fight_item/weapon82.png" style="margin:1px;">',
      },
      grena83: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u0413\u0440\u0430\u043D\u0430\u0442\u0430 \xAB\u0414\u0443\u0445\xBB")',
        image:
          '<img class="icon" src="/@/images/obj/fight_item/weapon83.png" style="margin:1px;">',
      },
      grena84: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u0413\u0440\u0430\u043D\u0430\u0442\u0430 \xAB\u041A\u0438\u0441\u043B\u043E\u0442\u043D\u0430\u044F\xBB")',
        image:
          '<img class="icon" src="/@/images/obj/fight_item/weapon84.png" style="margin:1px;">',
      },
      grena85: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u0413\u0440\u0430\u043D\u0430\u0442\u0430 \xAB\u0421\u0432\u0435\u0442\u043B\u044F\u0447\u043E\u043A\xBB")',
        image:
          '<img class="icon" src="/@/images/obj/fight_item/weapon85.png" style="margin:1px;">',
      },
      grena66m1: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u041A\u043E\u043A\u0442\u0435\u0439\u043B\u044C \u041C\u043E\u043B\u043E\u0442\u043E\u0432\u0430 [\u0423\u043B\u044C\u0442\u0440\u0430]")',
        image:
          '<img class="icon" src="/@/images/obj/weapon66_mf1.png" style="margin:1px;">',
      },
      grena66: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u041A\u043E\u043A\u0442\u0435\u0439\u043B\u044C \u041C\u043E\u043B\u043E\u0442\u043E\u0432\u0430"):not(:contains("[\u0423\u043B\u044C\u0442\u0440\u0430]"))',
        image:
          '<img class="icon" src="/@/images/obj/weapon66.png" style="margin:1px;">',
      },
      grena63m2: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u041A\u043B\u0430\u0441\u0442\u0435\u0440\u043D\u0430\u044F \u0433\u0440\u0430\u043D\u0430\u0442\u0430 [\u041C\u0435\u0433\u0430]")',
        image:
          '<img class="icon" src="/@/images/obj/weapon63_mf2.png" style="margin:1px;">',
      },
      grena63m1: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u041A\u043B\u0430\u0441\u0442\u0435\u0440\u043D\u0430\u044F \u0433\u0440\u0430\u043D\u0430\u0442\u0430 [\u0423\u043B\u044C\u0442\u0440\u0430]")',
        image:
          '<img class="icon" src="/@/images/obj/weapon63_mf1.png" style="margin:1px;">',
      },
      grena63: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u041A\u043B\u0430\u0441\u0442\u0435\u0440\u043D\u0430\u044F \u0433\u0440\u0430\u043D\u0430\u0442\u0430"):not(:contains("[\u0423\u043B\u044C\u0442\u0440\u0430]")):not(:contains("[\u041C\u0435\u0433\u0430]"))',
        image:
          '<img class="icon" src="/@/images/obj/weapon63.png" style="margin:1px;">',
      },
      c4: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u0412\u0437\u0440\u044B\u0432\u0447\u0430\u0442\u043A\u0430 \u04214")',
        image:
          '<img class="icon" src="/@/images/obj/fight_item/weapon88.png" style="margin:1px;">',
      },
      grena37: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u0431\u043E\u043C\u0431\u0430-\u0432\u043E\u043D\u044E\u0447\u043A\u0430")',
        image:
          '<img class="icon" src="/@/images/obj/weapon37.png" style="margin:1px;">',
      },
      grena38: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u0425\u043B\u043E\u043F\u0443\u0448\u043A\u0430\u2014\u0440\u0430\u0437\u043B\u0443\u0447\u043D\u0438\u0446\u0430")',
        image:
          '<img class="icon" src="/@/images/obj/weapon38.png" style="margin:1px;">',
      },
      grena46: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u041C\u043E\u0449\u043D\u044B\u0439 \u0441\u043D\u0435\u0436\u043E\u043A")',
        image:
          '<img class="icon" src="/@/images/obj/weapon46.png" style="margin:1px;">',
      },
      grena79: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u0412\u0437\u0440\u044B\u0432\u043D\u043E\u0439 \u043C\u0430\u043D\u0434\u0430\u0440\u0438\u043D")',
        image:
          '<img class="icon" src="/@/images/obj/fight_item/weapon79.png" style="margin:1px;">',
      },
      grduck: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u0413\u0440\u0430\u043D\u0430\u0442\u0430 \xAB\u0423\u0442\u043E\u0447\u043A\u0430\xBB")',
        image:
          '<img class="icon" src="/@/images/obj/dung_prize/duck.png" style="margin:1px;">',
      },
      easydo: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u0421\u0432\u0435\u0442\u043E\u0448\u0443\u043C\u043E\u0432\u0430\u044F \u0433\u0440\u0430\u043D\u0430\u0442\u0430")',
        image:
          '<img class="icon" src="/@/images/obj/weapon62.png" style="margin:1px;">',
      },
      svistok: {
        turns: "1",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u0432 \u0431\u043E\u0439 \u043E\u0442\u0440\u044F\u0434 \u041E\u041C\u041E\u041D\u0430")',
        image:
          '<img class="icon" src="/@/images/obj/item28.png" style="margin:1px;">',
      },
      easytarg: {
        turns: "5",
        cnt: "",
        pn: "et",
        fstr: 'p:contains("\u0421\u0432\u0435\u0442\u043E\u0448\u0443\u043C\u043E\u0432\u0430\u044F \u0433\u0440\u0430\u043D\u0430\u0442\u0430")',
        image: '<i class="icon icon-easytarget" style="margin:1px;"></i>',
      },
      dim: {
        turns: "2",
        cnt: "1",
        pn: "f",
        fstr: 'p:contains("\u0414\u044B\u043C\u043E\u0432\u0430\u044F \u0448\u0430\u0448\u043A\u0430")',
        image: '<i class="icon icon-foggranade" style="margin:1px;"></i>',
      },
      sovetabil7: {
        turns: "1",
        cnt: "5",
        pn: "f",
        fstr: 'p:contains("\u043A\u043E\u043C\u0430\u043D\u0434\u0443\u0435\u0442 \u041E\u041C\u041E\u041D\u0443")',
        image:
          '<span class="sovetabil7"><i class="icon" style="margin:1px;"></i></span>',
      },
      sovetabil1: {
        turns: "1",
        cnt: "",
        pn: "f",
        fstr: 'p:contains("\u0432\u043E\u043E\u0434\u0443\u0448\u0435\u0432\u043B\u044F\u0435\u0442 \u0438\u0437\u0431\u0438\u0440\u0430\u0442\u0435\u043B\u0435\u0439")',
        image:
          '<span class="sovetabil1"><i class="icon" style="margin:1px;"></i></span>',
      },
      periscope: {
        turns: "1",
        cnt: "",
        pn: "f",
        fstr: 'p:contains("\u0432\u044B\u0437\u044B\u0432\u0430\u0435\u0442 \u043F\u043E\u0434\u043B\u043E\u0434\u043A\u0443")',
        image: '<span class="sub-periscope"><i></i></span>',
      },
      "rage-1": {
        turns: "",
        cnt: "",
        pn: "f",
        fstr: 'p:contains("\u0432\u0441\u043F\u043B\u044B\u0432\u0430\u0435\u0442 \u0441\u043E \u0434\u043D\u0430")',
        image:
          '<span class="rage-1"><i style="zoom:0.9; margin:1px;"></i></span>',
      },
      car_sw2: {
        turns: "3",
        cnt: "5",
        pn: "f",
        fstr: 'p:contains("\u0410\u0431\u0441\u043E\u043B\u044E\u0442\u043D\u0443\u044E \u0437\u0430\u0449\u0438\u0442\u0443")',
        image:
          '<img class="icon" src="/css/images/obj/beast_ability/ability_sw_hide.png" style="margin:1px;">',
      },
      ruslan: {
        turns: "1",
        cnt: "9",
        pn: "f",
        fstr: 'p:contains("\u043F\u043E\u043F\u043E\u043B\u043D\u044F\u0435\u0442 \u0437\u0430\u043F\u0430\u0441\u044B \u0431\u043E\u0435\u043F\u0440\u0438\u043F\u0430\u0441\u043E\u0432")',
        image:
          '<img class="icon" src="/@/images/obj/cars/70.png" style="margin:1px; filter: contrast(2.0);">',
      },
      tramp: {
        turns: "1",
        cnt: "5",
        pn: "f",
        fstr: 'p:contains("\u0432\u0435\u043B\u0438\u043A\u0438\u043C, \u043A\u0430\u043A")',
        image:
          '<img class="icon" src="/@/images/loc/trump/talant_3.png" style="margin:1px; filter: contrast(2.0);">',
      },
      mgs: {
        turns: "1",
        cnt: "5",
        pn: "l",
        fstr: 'p:contains("\u041C\u043E\u0441\u0413\u043E\u0441\u0421\u0442\u0440\u0430\u0445")',
        image:
          '<img class="icon" src="/@/images/obj/8march2/items/128/6.png" style="margin:1px; filter: contrast(2.0);">',
      },
      rabbit: {
        turns: "1",
        cnt: "5",
        pn: "l",
        fstr: 'p:contains("\u041F\u0430\u0441\u0445\u0430\u043B\u044C\u043D\u044B\u0439 \u043A\u0440\u043E\u043B\u0438\u043A")',
        image:
          '<img class="icon" src="/@/images/obj/rabbit.png" style="margin:1px;">',
      },
      rocketab1: {
        turns: "1",
        cnt: "",
        pn: "f",
        fstr: 'p:contains("\u0420\u0430\u043A\u0435\u0442\u0430 \u0438\u0433\u0440\u043E\u043A\u0430")',
        image: '<i class="icon icon-rocket-1" style="margin:1px;"></i>',
      },
      sany: {
        turns: "1",
        cnt: "2",
        pn: "f",
        fstr: 'p:contains("\u043A\u0430\u0442\u0430\u0435\u0442\u0441\u044F \u043D\u0430 \u0441\u0430\u043D\u044F\u0445")',
        image:
          '<img class="icon" src="/@/images/obj/cars/56.png" style="margin:1px;">',
      },
      roketxsany: {
        turns: "1",
        cnt: "",
        pn: "l",
        fstr: 'p:contains("\u0441\u043F\u043E\u0441\u043E\u0431\u043D\u043E\u0441\u0442\u044C \u041D\u043E\u0432\u043E\u0433\u043E\u0434\u043D\u0435\u0435 \u0432\u044B\u0437\u0434\u043E\u0440\u043E\u0432\u043B\u0435\u043D\u0438\u0435")',
        image:
          '<img class="icon" src="/@/images/obj/cars/56.png" style="margin:1px;"><span style="color:#001dff; margin-left:-10px; font-size:14px;">&otimes;</span>',
      },
      gazi: {
        turns: "1",
        cnt: "2",
        pn: "f",
        fstr: 'p:contains("\u0416\u0435\u0440\u0442\u0432\u0430 \u043E\u0442\u0440\u0430\u0432\u043B\u044F\u0435\u0442\u0441\u044F")',
        image:
          '<img class="icon" src="/@/images/obj/cars/51.png" style="margin:1px;">',
      },
      roketxgazi: {
        turns: "1",
        cnt: "",
        pn: "l",
        fstr: 'p:contains("\u0441\u043F\u043E\u0441\u043E\u0431\u043D\u043E\u0441\u0442\u044C \u0412\u044B\u0445\u043B\u043E\u043F\u043D\u044B\u0435 \u0433\u0430\u0437\u044B")',
        image:
          '<img class="icon" src="/@/images/obj/cars/51.png" style="margin:1px;"><span style="color:#ff0000; margin-left:-10px; font-size:14px;">&otimes;</span>',
      },
      rocketab2: {
        turns: "1",
        cnt: "9",
        pn: "f",
        fstr: 'p:contains("\u043E\u0431\u043B\u0435\u0442\u0435\u0432 \u0432\u043E\u043A\u0440\u0443\u0433 \u0417\u0435\u043C\u043B\u0438")',
        image: '<i class="icon icon-rocket-2" style="margin:1px;"></i>',
      },
      noheal: {
        turns: "",
        cnt: "",
        pn: "l",
        fstr: 'p:contains("\u043D\u0435 \u043C\u043E\u0436\u0435\u0442 \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0437\u0434\u043E\u0440\u043E\u0432\u044C\u0435 \u043D\u0438\u0447\u0435\u043C")',
        image:
          '<span class="icon icon-heal" style="margin:1px;position:relative;"><span style="color:#ff0000; position:absolute; font-size:14px; left:4px; top:-4px;">&otimes; </span></span>',
      },
      car_sw: {
        turns: "1",
        cnt: "5",
        pn: "f",
        fstr: 'p:contains("\u0417\u0432\u0435\u0437\u0434\u0430 \u0441\u043C\u0435\u0440\u0442\u0438")',
        image:
          '<img class="icon" src="/css/images/obj/beast_ability/ability_sw_deathray_2.png" style="margin:1px;">',
      },
      forcejoin: {
        turns: "1",
        cnt: "",
        pn: "f",
        fstr: 'p:contains("\u0432\u043C\u0435\u0448\u0438\u0432\u0430\u0435\u0442\u0441\u044F \u0432 \u0431\u043E\u0439")',
        image: '<span class="icon icon-forcejoin" style="margin:1px;"></span>',
      },
      kgranat: {
        turns: "4",
        cnt: "",
        pn: "f",
        fstr: 'p:contains("\u041A\u0430\u043B\u044C\u044F\u043D \xAB\u0413\u0440\u0430\u043D\u0430\u0442\u043E\u0432\u044B\u0439\xBB")',
        image:
          '<img class="icon" src="/@/images/obj/shisha/red1.png" style="margin:1px;">',
      },
      kled: {
        turns: "6",
        cnt: "",
        pn: "f",
        fstr: 'p:contains("\u041A\u0430\u043B\u044C\u044F\u043D \xAB\u041B\u0435\u0434\u044F\u043D\u043E\u0439\xBB")',
        image:
          '<img class="icon" src="/@/images/obj/shisha/frost1.png" style="margin:1px;">',
      },
      nokick: {
        turns: "2",
        cnt: "",
        pn: "f",
        fstr: 'p:contains("\u041D\u0435 \u0431\u0435\u0439\u0442\u0435 \u0435\u0433\u043E!")',
        image:
          '<span class="red">\u041D\u0435 \u0431\u0438\u0442\u044C! </span>',
      },
      malina: {
        turns: "1",
        cnt: "",
        pn: "f",
        fstr: 'p:contains("\u0440\u0430\u0437\u0433\u0430\u0434\u044B\u0432\u0430\u0435\u0442 \u041A\u043E\u043C\u0431\u0438\u043D\u0430\u0446\u0438\u044E \u041F\u0430\u0445\u0430\u043D\u0430")',
        image:
          '<img class="icon" src="/@/images/obj/vovan_note.png" style="margin:1px;">',
      },
    };
    var I = window.Moscowpoly,
      Xt = window.SteppedEase,
      se = window.TweenLite;
    function Vt() {
      (I.animateDices = function (e) {
        var t = this,
          n = this.$dice1,
          o = this.$dice2;
        n.unbind("click"),
          o.unbind("click"),
          n.removeAttr("style"),
          n.css({ "background-position": "0 0" }).show(0);
        var r = mt_rand(10, 20),
          a = (mt_rand(1, 2) * r) / 1e3,
          s = se.to(n, a, {
            backgroundPosition: -1 * 65 * r + "px 0",
            ease: Xt.config(r),
            paused: !0,
            onComplete: function () {
              n
                .css("background-position", "")
                .removeClass("i-1 i-2 i-3 i-4 i-5 i-6")
                .addClass("i-" + e[0]),
                a >= l && t.onAnimateDicesComplete();
            },
          });
        o.removeAttr("style"), o.css("background-position", "0 -65px").show(0);
        var c = mt_rand(10, 20),
          l = (mt_rand(1, 2) * c) / 1e3,
          d = se.to(o, l, {
            backgroundPosition: -1 * 65 * c + "px -65px",
            ease: Xt.config(c),
            paused: !0,
            onComplete: function () {
              o
                .css("background-position", "")
                .removeClass("i-1 i-2 i-3 i-4 i-5 i-6")
                .addClass("i-" + e[1]),
                a < l && t.onAnimateDicesComplete();
            },
          }),
          p = I.dicePositions[mt_rand(0, I.dicePositions.length - 1)];
        n.css(p);
        var g = { ease: Power1.easeOut, paused: !0 };
        for (var f in p) g[f] = mt_rand(90, 350);
        var y = se.to(n, a, g);
        o.css(p);
        var v = { ease: Power1.easeOut, paused: !0 };
        for (var f in p)
          (v[f] = mt_rand(90, 350)),
            Math.abs(g[f] - v[f]) < 35 && (g[f] += g[f] > v[f] ? 50 : -50);
        var q = se.to(o, l, v);
        s.play(), d.play(), y.play(), q.play();
      }),
        (I.animateFigureRoute = function (e) {
          if (e.length == 0) {
            this.setInAction(!1),
              this.setCellActive(this.data.current),
              this.updateInfoHTML(),
              this.initState();
            return;
          }
          var t = this,
            n = I.getFigurePositionByCell(e[0]);
          se.to(this.$figure, 0.1, {
            top: n.top,
            left: n.left,
            ease: Linear.easeNone,
            paused: !1,
            onComplete: function () {
              (e = e.splice(1, e.length - 1)), t.animateFigureRoute(e);
            },
          });
        }),
        (I.doActivate = function () {
          if (!this.inAction) {
            this.setInAction(!0);
            var e = this;
            postUrl(
              "/home/moscowpoly_activate/",
              { action: "moscowpoly_activate", ajax: 1 },
              "post",
              function (t) {
                (e.state = t.state),
                  e.setInAction(!1),
                  e.updateInfoHTML(),
                  e.initState();
              }
            );
          }
        }),
        (I.dropDices = function (e = 1) {
          if (this.inAction || this.state.rolls_left <= 0 || e <= 0) return;
          this.setInAction(!0);
          let t = this,
            n = () => {
              postUrl(
                "/home/moscowpoly_roll/",
                { action: "moscowpoly_roll", ajax: 1 },
                "post",
                function (o) {
                  (t.lastMove = o),
                    (t.state = o.state),
                    t.animateDices(o.rollResult),
                    o.text_m && t.addAlert(o.text_m),
                    --e > 0 && t.state.rolls_left > 0
                      ? (t.doActivate(), n())
                      : t.setInAction(!1);
                }
              );
            };
          n();
        }),
        (I.show = function () {
          var e = this;
          postUrl(
            "/home/moscowpoly_state/",
            { action: "moscowpoly_state", ajax: 1 },
            "post",
            function (t) {
              e.open(t);
              let n = T({
                text: "\u0411\u0440\u043E\u0441\u0438\u0442\u044C 10",
                title:
                  "\u0411\u0440\u043E\u0441\u0438\u0442\u044C 10 \u043A\u0443\u0431\u0438\u043A\u043E\u0432 \u0441 \u0430\u043A\u0442\u0438\u0432\u0430\u0446\u0438\u0435\u0439 \u043A\u0430\u0436\u0434\u043E\u0439 \u0438\u0437 \u043A\u043B\u0435\u0442\u043E\u043A.",
                onClick: function () {
                  I.dropDices(10);
                },
                className: "moscowpoly-multi",
                disableAfterClick: !0,
              });
              t.text_m && e.addAlert(t.text_m),
                $(".moscowpoly-panel__td-center").append(n);
            }
          );
        });
    }
    var co = [
      {
        selector:
          "#content > div > div.boss-common-block > div.boss-common-bottom-panel > div > div > span.boss-common-active-from-value",
        url: new URL(window.location.href).origin + "/shaman/",
        imgSrc: "/@/images/loc/shaman/abil_6.png",
        targetHref: "/shaman/",
      },
      {
        selector:
          "#content > div > div > div.grumpy2019-bottom-panel > div.grumpy2019-available-block > span.grumpy2019-available-value",
        url: new URL(window.location.href).origin + "/grumpy/",
        imgSrc: "/@/images/loc/grumpy/abils/abil_1.png",
        targetHref: "/grumpy/",
      },
      {
        selector: "#spanMatrixTimer",
        url: new URL(window.location.href).origin + "/matrix/",
        imgSrc: "/@/images/obj/beast_ability/ability54.png",
        targetHref: "/matrix/",
      },
      {
        selector: ".worldwar2025-available-value",
        url: new URL(window.location.href).origin + "/tariffs/",
        imgSrc: "/@/images/obj/gifts2025/may/box_worldwar.png",
        targetHref: "/tariffs/",
      },
      {
        selector: ".carlson2025-available-value",
        url: new URL(window.location.href).origin + "/karlsson/",
        imgSrc: "/@/images/obj/gifts2025/may/box_carlson.png",
        targetHref: "/karlsson/",
      },
      {
        selector:
          "#content > div > div.rocket2023-block > div.rocket2023-available-block > span.rocket2023-available-value",
        url: new URL(window.location.href).origin + "/kosmodromx/",
        imgSrc: "/@/images/obj/gifts2023/may/abil_kosm_smoke.png",
        targetHref: "/kosmodromx/",
      },
      {
        selector: "TODO dyi selector",
        url: new URL(window.location.href).origin + "/kosmodromx/",
        imgSrc: "/@/images/loc/rocket/rocket.png",
        targetHref: "/kosmodromx/",
      },
      {
        selector:
          "#hawthorn-popup > div > div.hawthorn-popup__actions > div > span",
        url: new URL(window.location.href).origin + "/trainer/vip/",
        imgSrc: "/@/images/loc/vip/hawthorn_icon.png",
        targetHref: "/trainer/vip/hawthorn/",
      },
      {
        selector:
          "#content > table > tbody > tr > td:nth-child(2) > div.block-bordered-tattoo > p:nth-child(3) > span",
        url: new URL(window.location.href).origin + "/nightclub/",
        imgSrc: "/@/images/obj/8march6/tattoo_mach.png",
        targetHref: "/nightclub/",
      },
      {
        selector:
          "#dino-tab-content-2 > div.dinopark-dino-stats > div:last-child > div.dinopark-dino-stat__value > span",
        url: new URL(window.location.href).origin + "/dinopark/",
        imgSrc: "/@/images/loc/dinopark/dinoegg.png",
        targetHref: "/dinopark/",
      },
      {
        selector:
          "#content > div > div.pilaf-actions .pilaf-activate-button-inner2",
        url: new URL(window.location.href).origin + "/teahouse/",
        imgSrc: "/@/images/loc/pilaf/objs/obj_3.png",
        targetHref: "/teahouse/",
      },
      {
        selector:
          "#content > div > div.bender-content > div.bender-use > div > div > button",
        url: new URL(window.location.href).origin + "/badasrobot/",
        imgSrc: "/@/images/obj/gifts2017/futurama/bender/head.png",
        targetHref: "/badasrobot/",
      },
    ];
    async function lo({
      selector: e,
      url: t,
      imgSrc: n,
      targetHref: o,
      onclick: r,
    }) {
      if (!e || !t || !n) {
        console.log("Could not fetch timer. Data missing.");
        return;
      }
      let a = await h(e, new URL(t).pathname);
      o === "/dinopark/" &&
        (n = (await h(".dinopark-dino-pic__img", "/dinopark/")).getAttribute(
          "src"
        ));
      let s = U(
        `<img style="width: 56px; height: 56px; cursor: pointer; ${
          o === "/shaman/" && "transform: scale(1.4);transform-origin: center;"
        }" src=${n} />`
      );
      !a || a === null
        ? (a = U("<span>\u0413\u043E\u0442\u043E\u0432\u043E</span>"))
        : a?.innerText ===
          "\u0417\u0430\u0431\u0440\u0430\u0442\u044C \u043F\u043E\u0439\u043B\u043E!"
        ? (a.innerText = "\u0413\u043E\u0442\u043E\u0432\u043E")
        : countdown(a),
        (a.style.cssText = Wt.hawthorn),
        a?.getAttribute("class")?.includes("button") &&
          $(a).css({ lineHeight: "24px", padding: "3px 12px" }),
        o === "/badasrobot/" && a.styles;
      let c = U("<div></div>");
      return (
        (c.style.cssText =
          "display: flex; align-items: center; flex-direction: column;"),
        c.appendChild(s),
        c.appendChild(a),
        o && s.addEventListener("click", () => AngryAjax.goToUrl(o)),
        r && s.addEventListener("click", r),
        c
      );
    }
    async function tt() {
      let e = async () => {
          let o = (
              await Promise.all(
                co.map(async (s) => {
                  try {
                    return await lo(s);
                  } catch (c) {
                    return console.log("Error processing timer:", s, c), null;
                  }
                })
              )
            ).filter(Boolean),
            r = U(
              `<div class="timers-container" style="${Wt.timersContainer}"></div>`
            );
          function a() {
            window.innerWidth < 1330
              ? (r.style.display = "none")
              : (r.style.display = "grid");
          }
          window.addEventListener("resize", a),
            a(),
            r.replaceChildren(...o),
            document.querySelector(".main-block").appendChild(r);
        },
        t = U(`
      <div class="button" style="position: fixed; top: 32px; right: 8px;" id="timers-trigger"><span class="f"><i class="rl"></i><i class="bl"></i><i class="brc"></i><div class="c" style="padding: 1px 3px;">
      \u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0422\u0430\u0439\u043C\u0435\u0440\u044B
      </div></span></div>
      `);
      t.addEventListener("click", () => {
        e(), t.remove();
      }),
        document.querySelector(".main-block").appendChild(t);
    }
    var Wt = {
      hawthorn: `
    text-align: center;
    margin: auto 4px;
    font-family: 'bloccregular';
    font-size: 16px;
    color: #ffffff;
    text-shadow: rgb(73, 73, 73) 2px 0px 0px, rgb(73, 73, 73) 1.75517px 0.958851px 0px, rgb(73, 73, 73) 1.0806px 1.68294px 0px, rgb(73, 73, 73) 0.141474px 1.99499px 0px, rgb(73, 73, 73) -0.832294px 1.81859px 0px, rgb(73, 73, 73) -1.60229px 1.19694px 0px, rgb(73, 73, 73) -1.97998px 0.28224px 0px, rgb(73, 73, 73) -1.87291px -0.701566px 0px, rgb(73, 73, 73) -1.30729px -1.5136px 0px, rgb(73, 73, 73) -0.421592px -1.95506px 0px, rgb(73, 73, 73) 0.567324px -1.91785px 0px, rgb(73, 73, 73) 1.41734px -1.41108px 0px, rgb(73, 73, 73) 1.92034px -0.558831px 0px;
  `,
      timersContainer: `
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
    min-width: 190px;
    position: fixed;
    top: 32px;
    right: 8px;
    font-size: 79%;
    font-family: Tahoma, Arial, sans-serif;
    line-height: 1.3;
    padding: 12px 6px;
    border-radius: 8px;
    background: rgba(0, 0, 0, 0.8);
    box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.3);
    border: none;
    min-width: 190px;
    `,
    };
    var Kt = window.player,
      Qe = window.showAlert,
      Vi = new URL(window.location.href).origin + "";
    var et = {
      accept: "*/*",
      "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
      "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
      "sec-fetch-dest": "empty",
      "sec-fetch-mode": "cors",
      "sec-fetch-site": "same-origin",
      "x-requested-with": "XMLHttpRequest",
    };
    async function po() {
      let e = await fetch(new URL(window.location.href).origin + "/casino/", {
          headers: et,
          referrer: new URL(window.location.href).origin + "/casino/",
          referrerPolicy: "strict-origin-when-cross-origin",
          body: "action=ore&count=20",
          method: "POST",
          mode: "cors",
          credentials: "include",
        }),
        { success: t } = await e.json();
      return { success: t };
    }
    async function he(e) {
      let t = await D();
      return t
        ? (Qe(
            `${e.name}`,
            `\u{1F6A7} Cooldown in effect. Retrying in ${t} seconds.`
          ),
          setTimeout(e, (t + 5) * 1e3),
          !0)
        : !1;
    }
    async function uo(e = "196690061") {
      await fetch(
        `${new URL(window.location.href).origin}/player/json/withdraw/${e}/`,
        {
          headers: {
            accept: "application/json, text/javascript, */*; q=0.01",
            "accept-language": "en-GB,en-US;q=0.9,en;q=0.8",
            "if-modified-since": new Date().toUTCString(),
            "sec-ch-ua": '"Chromium";v="131", "Not_A Brand";v="24"',
            "sec-ch-ua-mobile": "?0",
            "sec-ch-ua-platform":
              Kt.nickname === "barifan" ? '"macOS"' : '"Linux"',
            "sec-fetch-dest": "empty",
            "sec-fetch-mode": "cors",
            "sec-fetch-site": "same-origin",
            "x-requested-with": "XMLHttpRequest",
          },
          referrer: new URL(window.location.href).origin + "/player/",
          referrerPolicy: "strict-origin-when-cross-origin",
          body: null,
          method: "GET",
          mode: "cors",
          credentials: "include",
        }
      );
    }
    async function fo() {
      await H("1052323"), await E(), await N(), await R(), await Q();
    }
    async function go() {
      await We(),
        await Ke(),
        await xe(),
        await tt(),
        ve(),
        Vt(),
        Je(),
        Ye(),
        Ze(),
        $e(),
        console.log("\u2139\uFE0F Enhanced client-side functionality."),
        window.SMURF_MODE && (console.log("SMURF MODE"), await Jt()),
        $(document).ajaxStop($e);
    }
    async function Jt() {
      async function e() {
        await fetch(new URL(window.location.href).origin + "/quest/", {
          headers: {
            accept: "*/*",
            "accept-language": "en-GB,en;q=0.9",
            "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
            "sec-fetch-dest": "empty",
            "sec-fetch-mode": "cors",
            "sec-fetch-site": "same-origin",
            "x-requested-with": "XMLHttpRequest",
          },
          referrer: new URL(window.location.href).origin + "/quest/",
          referrerPolicy: "strict-origin-when-cross-origin",
          body: "action=nextstep&__ajax=1&return_url=%2Fquest%2F",
          method: "POST",
          mode: "cors",
          credentials: "include",
        });
      }
      $(document).ajaxStop(function () {
        location.pathname === "/quest/" && e();
      });
    }
    return nn(mo);
  })();
  utils_.init();
  //# sourceMappingURL=bundle.js.map

})();
