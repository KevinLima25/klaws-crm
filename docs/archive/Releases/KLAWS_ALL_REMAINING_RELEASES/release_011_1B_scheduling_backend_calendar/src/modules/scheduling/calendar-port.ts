export interface CalendarPort{isFree(start:string,end:string):Promise<boolean>;createEvent(input:unknown):Promise<{eventId:string}>;cancelEvent(id:string):Promise<void>}
