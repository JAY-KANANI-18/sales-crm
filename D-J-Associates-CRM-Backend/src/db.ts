import { LogAction, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const tableMap = {
  user: 'user',
  company: 'company',
  role: 'role',
  product: 'product',
  customer: 'customer',
  stockgroup: 'stockGroup',
  stockcategory: 'stockCategory',
  group: 'group',
  task: 'task',
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const instanceMap: Record<string, any> = {
  user: prisma.user,
  company: prisma.company,
  role: prisma.role,
  product: prisma.product,
  customer: prisma.customer,
  stockgroup: prisma.stockGroup,
  stockcategory: prisma.stockCategory,
  group: prisma.group,
  task: prisma.task,
};

function getChangedValues(obj1: Record<string, object>, obj2: Record<string, object>) {
  const changed: Record<string, object> = {};

  for (const key in obj2) {
    if (
      Object.prototype.hasOwnProperty.call(obj2, key) &&
      !Object.is(obj1[key], obj2[key]) &&
      obj2[key] !== undefined
    ) {
      changed[key] = obj2[key];
    }
  }

  return changed;
}

prisma.$use(async (params, next) => {
  if (params.model !== 'Logs' && params.model !== 'Quotation' && ['update'].includes(params.action)) {
    try {
      const previousValues = await instanceMap[
        params.model?.toLocaleLowerCase() as keyof typeof instanceMap
      ].findUnique({
        where: {
          id: params.args.where.id,
        },
      });

      const newValues = params.args.data;

      await prisma.logs.create({
        data: {
          newValues: JSON.stringify(getChangedValues(previousValues, newValues)),
          previousValues: JSON.stringify(previousValues),
          updatedBy: {
            connect: {
              id: params.args.data.updatedById,
            },
          },
          action: params.action.toUpperCase() as LogAction,
          [tableMap[params.model?.toLocaleLowerCase() as keyof typeof tableMap]]: {
            connect: {
              id: params.args.where.id,
            },
          },
        },
      });
    } catch (error) {
      console.log({ error });
    }
  }

  const result = await next(params);

  if (params.model !== 'Logs' && params.model !== 'Quotation' && params.action == 'create') {
    try {
      await prisma.logs.create({
        data: {
          newValues: JSON.stringify(params.args.data),
          previousValues: JSON.stringify({}),
          action: params.action.toUpperCase() as LogAction,
          [tableMap[params.model?.toLocaleLowerCase() as keyof typeof tableMap]]: {
            connect: {
              id: result.id,
            },
          },
          updatedBy: {
            connect: {
              id: params.args.data.updatedById,
            },
          },
        },
      });
    } catch (error) {
      console.log({ error });
    }
  }

  return result;
});

export { prisma };
