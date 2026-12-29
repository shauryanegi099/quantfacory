// Written by scripts/register.mjs. Do not edit.
import type { LessonData } from "@/lib/lesson-types";
import { data as l0_1 } from "@/content/lessons/0-1/data";
import { data as l0_2 } from "@/content/lessons/0-2/data";
import { data as l0_3 } from "@/content/lessons/0-3/data";
import { data as l0_4 } from "@/content/lessons/0-4/data";
import { data as l0_5 } from "@/content/lessons/0-5/data";
import { data as l0_6 } from "@/content/lessons/0-6/data";
import { data as l0_7 } from "@/content/lessons/0-7/data";
import { data as l0_8 } from "@/content/lessons/0-8/data";
import { data as l1_1 } from "@/content/lessons/1-1/data";
import { data as l1_2 } from "@/content/lessons/1-2/data";
import { data as l1_3 } from "@/content/lessons/1-3/data";
import { data as l1_4 } from "@/content/lessons/1-4/data";
import { data as l1_5 } from "@/content/lessons/1-5/data";
import { data as l1_6 } from "@/content/lessons/1-6/data";
import { data as l1_7 } from "@/content/lessons/1-7/data";
import { data as l1_8 } from "@/content/lessons/1-8/data";
import { data as l1_9 } from "@/content/lessons/1-9/data";
import { data as l2_1 } from "@/content/lessons/2-1/data";
import { data as l2_2 } from "@/content/lessons/2-2/data";
import { data as l2_3 } from "@/content/lessons/2-3/data";
import { data as l2_4 } from "@/content/lessons/2-4/data";
import { data as l2_5 } from "@/content/lessons/2-5/data";
import { data as l2_6 } from "@/content/lessons/2-6/data";
import { data as l2_7 } from "@/content/lessons/2-7/data";
import { data as l2_8 } from "@/content/lessons/2-8/data";
import { data as l2_9 } from "@/content/lessons/2-9/data";
import { data as l2_10 } from "@/content/lessons/2-10/data";
import { data as l2_11 } from "@/content/lessons/2-11/data";
import { data as l2_12 } from "@/content/lessons/2-12/data";
import { data as l2_13 } from "@/content/lessons/2-13/data";
import { data as l2_14 } from "@/content/lessons/2-14/data";
import { data as l2_15 } from "@/content/lessons/2-15/data";
import { data as l3_1 } from "@/content/lessons/3-1/data";
import { data as l3_2 } from "@/content/lessons/3-2/data";
import { data as l3_3 } from "@/content/lessons/3-3/data";
import { data as l3_4 } from "@/content/lessons/3-4/data";
import { data as l3_5 } from "@/content/lessons/3-5/data";
import { data as l3_6 } from "@/content/lessons/3-6/data";
import { data as l3_7 } from "@/content/lessons/3-7/data";
import { data as l3_8 } from "@/content/lessons/3-8/data";
import { data as l3_9 } from "@/content/lessons/3-9/data";
import { data as l3_10 } from "@/content/lessons/3-10/data";
import { data as l3_11 } from "@/content/lessons/3-11/data";
import { data as l3_12 } from "@/content/lessons/3-12/data";
import { data as l3_13 } from "@/content/lessons/3-13/data";
import { data as l3_14 } from "@/content/lessons/3-14/data";
import { data as l4_1 } from "@/content/lessons/4-1/data";
import { data as l4_2 } from "@/content/lessons/4-2/data";
import { data as l4_3 } from "@/content/lessons/4-3/data";
import { data as l4_4 } from "@/content/lessons/4-4/data";
import { data as l4_5 } from "@/content/lessons/4-5/data";
import { data as l4_6 } from "@/content/lessons/4-6/data";
import { data as l4_7 } from "@/content/lessons/4-7/data";
import { data as l5_1 } from "@/content/lessons/5-1/data";
import { data as l5_2 } from "@/content/lessons/5-2/data";
import { data as l5_3 } from "@/content/lessons/5-3/data";
import { data as l5_4 } from "@/content/lessons/5-4/data";
import { data as l5_5 } from "@/content/lessons/5-5/data";
import { data as l5_6 } from "@/content/lessons/5-6/data";
import { data as l5_7 } from "@/content/lessons/5-7/data";
import { data as l6_1 } from "@/content/lessons/6-1/data";
import { data as l6_2 } from "@/content/lessons/6-2/data";
import { data as l6_3 } from "@/content/lessons/6-3/data";
import { data as l6_4 } from "@/content/lessons/6-4/data";
import { data as l6_5 } from "@/content/lessons/6-5/data";
import { data as l6_6 } from "@/content/lessons/6-6/data";
import { data as l6_7 } from "@/content/lessons/6-7/data";
import { data as l6_8 } from "@/content/lessons/6-8/data";
import { data as l7_1 } from "@/content/lessons/7-1/data";
import { data as l7_2 } from "@/content/lessons/7-2/data";
import { data as l7_3 } from "@/content/lessons/7-3/data";
import { data as l7_4 } from "@/content/lessons/7-4/data";
import { data as l7_5 } from "@/content/lessons/7-5/data";
import { data as l7_6 } from "@/content/lessons/7-6/data";
import { data as l7_7 } from "@/content/lessons/7-7/data";
import { data as l7_8 } from "@/content/lessons/7-8/data";
import { data as l7_9 } from "@/content/lessons/7-9/data";
import { data as l8_1 } from "@/content/lessons/8-1/data";
import { data as l8_2 } from "@/content/lessons/8-2/data";
import { data as l8_3 } from "@/content/lessons/8-3/data";
import { data as l8_4 } from "@/content/lessons/8-4/data";
import { data as l8_5 } from "@/content/lessons/8-5/data";
import { data as l8_6 } from "@/content/lessons/8-6/data";
import { data as l8_7 } from "@/content/lessons/8-7/data";
import { data as l8_8 } from "@/content/lessons/8-8/data";
import { data as l8_9 } from "@/content/lessons/8-9/data";
import { data as l9_1 } from "@/content/lessons/9-1/data";
import { data as l9_2 } from "@/content/lessons/9-2/data";
import { data as l9_3 } from "@/content/lessons/9-3/data";
import { data as l9_4 } from "@/content/lessons/9-4/data";
import { data as l9_5 } from "@/content/lessons/9-5/data";
import { data as l9_6 } from "@/content/lessons/9-6/data";
import { data as l9_7 } from "@/content/lessons/9-7/data";
import { data as l9_8 } from "@/content/lessons/9-8/data";
import { data as l10_1 } from "@/content/lessons/10-1/data";
import { data as l10_2 } from "@/content/lessons/10-2/data";
import { data as l10_3 } from "@/content/lessons/10-3/data";
import { data as l10_4 } from "@/content/lessons/10-4/data";
import { data as l10_5 } from "@/content/lessons/10-5/data";
import { data as l10_6 } from "@/content/lessons/10-6/data";
import { data as l11_1 } from "@/content/lessons/11-1/data";
import { data as l11_2 } from "@/content/lessons/11-2/data";
import { data as l11_3 } from "@/content/lessons/11-3/data";
import { data as l11_4 } from "@/content/lessons/11-4/data";
import { data as l11_5 } from "@/content/lessons/11-5/data";
import { data as l11_6 } from "@/content/lessons/11-6/data";
import { data as l11_7 } from "@/content/lessons/11-7/data";
import { data as l11_8 } from "@/content/lessons/11-8/data";
import { data as l12_1 } from "@/content/lessons/12-1/data";
import { data as l12_2 } from "@/content/lessons/12-2/data";
import { data as l12_3 } from "@/content/lessons/12-3/data";
import { data as l12_4 } from "@/content/lessons/12-4/data";
import { data as l12_5 } from "@/content/lessons/12-5/data";
import { data as l12_6 } from "@/content/lessons/12-6/data";
import { data as l12_7 } from "@/content/lessons/12-7/data";
import { data as l13_1 } from "@/content/lessons/13-1/data";
import { data as l13_2 } from "@/content/lessons/13-2/data";
import { data as l13_3 } from "@/content/lessons/13-3/data";
import { data as l13_4 } from "@/content/lessons/13-4/data";
import { data as l13_5 } from "@/content/lessons/13-5/data";
import { data as l13_6 } from "@/content/lessons/13-6/data";
import { data as l14_1 } from "@/content/lessons/14-1/data";
import { data as l14_2 } from "@/content/lessons/14-2/data";
import { data as l14_3 } from "@/content/lessons/14-3/data";
import { data as l14_4 } from "@/content/lessons/14-4/data";
import { data as l14_5 } from "@/content/lessons/14-5/data";
import { data as l14_6 } from "@/content/lessons/14-6/data";
import { data as l14_7 } from "@/content/lessons/14-7/data";
import { data as l14_8 } from "@/content/lessons/14-8/data";
import { data as l14_9 } from "@/content/lessons/14-9/data";
import { data as l14_10 } from "@/content/lessons/14-10/data";
import { data as l14_11 } from "@/content/lessons/14-11/data";
import { data as l15_1 } from "@/content/lessons/15-1/data";
import { data as l15_2 } from "@/content/lessons/15-2/data";
import { data as l15_3 } from "@/content/lessons/15-3/data";
import { data as l15_4 } from "@/content/lessons/15-4/data";
import { data as l15_5 } from "@/content/lessons/15-5/data";
import { data as l15_6 } from "@/content/lessons/15-6/data";
import { data as l15_7 } from "@/content/lessons/15-7/data";
import { data as l15_8 } from "@/content/lessons/15-8/data";
import { data as l15_9 } from "@/content/lessons/15-9/data";
import { data as l15_10 } from "@/content/lessons/15-10/data";
import { data as l16_1 } from "@/content/lessons/16-1/data";
import { data as l16_2 } from "@/content/lessons/16-2/data";
import { data as l16_3 } from "@/content/lessons/16-3/data";
import { data as l16_4 } from "@/content/lessons/16-4/data";
import { data as l16_5 } from "@/content/lessons/16-5/data";
import { data as l16_6 } from "@/content/lessons/16-6/data";
import { data as l16_7 } from "@/content/lessons/16-7/data";
import { data as l16_8 } from "@/content/lessons/16-8/data";
import { data as l16_9 } from "@/content/lessons/16-9/data";
import { data as l17_1 } from "@/content/lessons/17-1/data";
import { data as l17_2 } from "@/content/lessons/17-2/data";
import { data as l17_3 } from "@/content/lessons/17-3/data";
import { data as l17_4 } from "@/content/lessons/17-4/data";
import { data as l17_5 } from "@/content/lessons/17-5/data";
import { data as l17_6 } from "@/content/lessons/17-6/data";
import { data as l18_1 } from "@/content/lessons/18-1/data";
import { data as l18_2 } from "@/content/lessons/18-2/data";
import { data as l18_3 } from "@/content/lessons/18-3/data";
import { data as l18_4 } from "@/content/lessons/18-4/data";
import { data as l18_5 } from "@/content/lessons/18-5/data";
import { data as l18_6 } from "@/content/lessons/18-6/data";
import { data as l18_7 } from "@/content/lessons/18-7/data";
import { data as l18_8 } from "@/content/lessons/18-8/data";
import { data as l18_9 } from "@/content/lessons/18-9/data";
import { data as l18_10 } from "@/content/lessons/18-10/data";
import { data as l18_11 } from "@/content/lessons/18-11/data";
import { data as l19_1 } from "@/content/lessons/19-1/data";
import { data as l19_2 } from "@/content/lessons/19-2/data";
import { data as l19_3 } from "@/content/lessons/19-3/data";
import { data as l19_4 } from "@/content/lessons/19-4/data";
import { data as l19_5 } from "@/content/lessons/19-5/data";
import { data as l19_6 } from "@/content/lessons/19-6/data";
import { data as l19_7 } from "@/content/lessons/19-7/data";
import { data as l19_8 } from "@/content/lessons/19-8/data";
import { data as l19_9 } from "@/content/lessons/19-9/data";
import { data as l19_10 } from "@/content/lessons/19-10/data";
import { data as l20_1 } from "@/content/lessons/20-1/data";
import { data as l20_2 } from "@/content/lessons/20-2/data";
import { data as l20_3 } from "@/content/lessons/20-3/data";
import { data as l20_4 } from "@/content/lessons/20-4/data";
import { data as l20_5 } from "@/content/lessons/20-5/data";
import { data as l20_6 } from "@/content/lessons/20-6/data";
import { data as l20_7 } from "@/content/lessons/20-7/data";
import { data as l20_8 } from "@/content/lessons/20-8/data";
import { data as l21_1 } from "@/content/lessons/21-1/data";
import { data as l21_2 } from "@/content/lessons/21-2/data";
import { data as l21_3 } from "@/content/lessons/21-3/data";
import { data as l21_4 } from "@/content/lessons/21-4/data";
import { data as l21_5 } from "@/content/lessons/21-5/data";
import { data as l21_6 } from "@/content/lessons/21-6/data";
import { data as l21_7 } from "@/content/lessons/21-7/data";
import { data as l21_8 } from "@/content/lessons/21-8/data";
import { data as l22_1 } from "@/content/lessons/22-1/data";
import { data as l22_2 } from "@/content/lessons/22-2/data";
import { data as l22_3 } from "@/content/lessons/22-3/data";
import { data as l22_4 } from "@/content/lessons/22-4/data";
import { data as l22_5 } from "@/content/lessons/22-5/data";
import { data as l22_6 } from "@/content/lessons/22-6/data";
import { data as l23_1 } from "@/content/lessons/23-1/data";
import { data as l23_2 } from "@/content/lessons/23-2/data";
import { data as l23_3 } from "@/content/lessons/23-3/data";
import { data as l23_4 } from "@/content/lessons/23-4/data";
import { data as l23_5 } from "@/content/lessons/23-5/data";
import { data as l23_6 } from "@/content/lessons/23-6/data";
import { data as l23_7 } from "@/content/lessons/23-7/data";
import { data as l23_8 } from "@/content/lessons/23-8/data";
import { data as l23_9 } from "@/content/lessons/23-9/data";
import { data as l23_10 } from "@/content/lessons/23-10/data";

/** Quizzes, cards, models and Python of every written lesson. */
export const WRITTEN_LESSONS: Record<string, LessonData> = {
  "0.1": l0_1,
  "0.2": l0_2,
  "0.3": l0_3,
  "0.4": l0_4,
  "0.5": l0_5,
  "0.6": l0_6,
  "0.7": l0_7,
  "0.8": l0_8,
  "1.1": l1_1,
  "1.2": l1_2,
  "1.3": l1_3,
  "1.4": l1_4,
  "1.5": l1_5,
  "1.6": l1_6,
  "1.7": l1_7,
  "1.8": l1_8,
  "1.9": l1_9,
  "2.1": l2_1,
  "2.2": l2_2,
  "2.3": l2_3,
  "2.4": l2_4,
  "2.5": l2_5,
  "2.6": l2_6,
  "2.7": l2_7,
  "2.8": l2_8,
  "2.9": l2_9,
  "2.10": l2_10,
  "2.11": l2_11,
  "2.12": l2_12,
  "2.13": l2_13,
  "2.14": l2_14,
  "2.15": l2_15,
  "3.1": l3_1,
  "3.2": l3_2,
  "3.3": l3_3,
  "3.4": l3_4,
  "3.5": l3_5,
  "3.6": l3_6,
  "3.7": l3_7,
  "3.8": l3_8,
  "3.9": l3_9,
  "3.10": l3_10,
  "3.11": l3_11,
  "3.12": l3_12,
  "3.13": l3_13,
  "3.14": l3_14,
  "4.1": l4_1,
  "4.2": l4_2,
  "4.3": l4_3,
  "4.4": l4_4,
  "4.5": l4_5,
  "4.6": l4_6,
  "4.7": l4_7,
  "5.1": l5_1,
  "5.2": l5_2,
  "5.3": l5_3,
  "5.4": l5_4,
  "5.5": l5_5,
  "5.6": l5_6,
  "5.7": l5_7,
  "6.1": l6_1,
  "6.2": l6_2,
  "6.3": l6_3,
  "6.4": l6_4,
  "6.5": l6_5,
  "6.6": l6_6,
  "6.7": l6_7,
  "6.8": l6_8,
  "7.1": l7_1,
  "7.2": l7_2,
  "7.3": l7_3,
  "7.4": l7_4,
  "7.5": l7_5,
  "7.6": l7_6,
  "7.7": l7_7,
  "7.8": l7_8,
  "7.9": l7_9,
  "8.1": l8_1,
  "8.2": l8_2,
  "8.3": l8_3,
  "8.4": l8_4,
  "8.5": l8_5,
  "8.6": l8_6,
  "8.7": l8_7,
  "8.8": l8_8,
  "8.9": l8_9,
  "9.1": l9_1,
  "9.2": l9_2,
  "9.3": l9_3,
  "9.4": l9_4,
  "9.5": l9_5,
  "9.6": l9_6,
  "9.7": l9_7,
  "9.8": l9_8,
  "10.1": l10_1,
  "10.2": l10_2,
  "10.3": l10_3,
  "10.4": l10_4,
  "10.5": l10_5,
  "10.6": l10_6,
  "11.1": l11_1,
  "11.2": l11_2,
  "11.3": l11_3,
  "11.4": l11_4,
  "11.5": l11_5,
  "11.6": l11_6,
  "11.7": l11_7,
  "11.8": l11_8,
  "12.1": l12_1,
  "12.2": l12_2,
  "12.3": l12_3,
  "12.4": l12_4,
  "12.5": l12_5,
  "12.6": l12_6,
  "12.7": l12_7,
  "13.1": l13_1,
  "13.2": l13_2,
  "13.3": l13_3,
  "13.4": l13_4,
  "13.5": l13_5,
  "13.6": l13_6,
  "14.1": l14_1,
  "14.2": l14_2,
  "14.3": l14_3,
  "14.4": l14_4,
  "14.5": l14_5,
  "14.6": l14_6,
  "14.7": l14_7,
  "14.8": l14_8,
  "14.9": l14_9,
  "14.10": l14_10,
  "14.11": l14_11,
  "15.1": l15_1,
  "15.2": l15_2,
  "15.3": l15_3,
  "15.4": l15_4,
  "15.5": l15_5,
  "15.6": l15_6,
  "15.7": l15_7,
  "15.8": l15_8,
  "15.9": l15_9,
  "15.10": l15_10,
  "16.1": l16_1,
  "16.2": l16_2,
  "16.3": l16_3,
  "16.4": l16_4,
  "16.5": l16_5,
  "16.6": l16_6,
  "16.7": l16_7,
  "16.8": l16_8,
  "16.9": l16_9,
  "17.1": l17_1,
  "17.2": l17_2,
  "17.3": l17_3,
  "17.4": l17_4,
  "17.5": l17_5,
  "17.6": l17_6,
  "18.1": l18_1,
  "18.2": l18_2,
  "18.3": l18_3,
  "18.4": l18_4,
  "18.5": l18_5,
  "18.6": l18_6,
  "18.7": l18_7,
  "18.8": l18_8,
  "18.9": l18_9,
  "18.10": l18_10,
  "18.11": l18_11,
  "19.1": l19_1,
  "19.2": l19_2,
  "19.3": l19_3,
  "19.4": l19_4,
  "19.5": l19_5,
  "19.6": l19_6,
  "19.7": l19_7,
  "19.8": l19_8,
  "19.9": l19_9,
  "19.10": l19_10,
  "20.1": l20_1,
  "20.2": l20_2,
  "20.3": l20_3,
  "20.4": l20_4,
  "20.5": l20_5,
  "20.6": l20_6,
  "20.7": l20_7,
  "20.8": l20_8,
  "21.1": l21_1,
  "21.2": l21_2,
  "21.3": l21_3,
  "21.4": l21_4,
  "21.5": l21_5,
  "21.6": l21_6,
  "21.7": l21_7,
  "21.8": l21_8,
  "22.1": l22_1,
  "22.2": l22_2,
  "22.3": l22_3,
  "22.4": l22_4,
  "22.5": l22_5,
  "22.6": l22_6,
  "23.1": l23_1,
  "23.2": l23_2,
  "23.3": l23_3,
  "23.4": l23_4,
  "23.5": l23_5,
  "23.6": l23_6,
  "23.7": l23_7,
  "23.8": l23_8,
  "23.9": l23_9,
  "23.10": l23_10,
};
